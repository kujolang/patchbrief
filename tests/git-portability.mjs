// Real Git/Kujo contract; intentionally grants no shell-execution capability.
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
const binary=process.env.KUJO_BIN;
assert.ok(binary,'Set KUJO_BIN to the native runtime');
const root=resolve('.'),directory=await mkdtemp(join(tmpdir(),'patchbrief portability ')),repo=join(directory,'repository');
const flags=['--isolated-imports','--untrusted','--allow-fs-read','--allow-process-exec','--allow-env-read','--allow-clock'];
try {
 await mkdir(repo);
 const git=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'});
 git('init','-q','-b','portable');git('config','user.name','Test');git('config','user.email','test@example.com');git('config','core.autocrlf','false');
 const unusual="café ' & $(touch injected).txt";
 await writeFile(join(repo,unusual),'before\n');git('add','--',unusual);git('commit','-qm','initial');
 await writeFile(join(repo,unusual),'after\n');await writeFile(join(repo,'untracked.md'),'new\n');
 const run=(entry,args=[],cwd=repo,extra={})=>spawnSync(binary,['run',entry,...flags,'--',...args],{cwd,env:{...process.env,KUJO_MODULE_PATH:'',...extra},encoding:'utf8',timeout:30000,maxBuffer:2*1024*1024});
 for(const interpreter of [false,true]) {
  if(interpreter)flags.push('--interpreter');
  const result=run(join(root,'patchbrief.kujo'),['summarize','--format','json']);
  assert.equal(result.status,0,result.stdout+result.stderr);
  const summary=JSON.parse(result.stdout);assert.equal(summary.summary.files_changed,2);assert.equal(summary.branch,'portable');
  assert.ok(summary.files.some(f=>f.path===unusual));assert.equal(summary.summary.lines_added,1);assert.equal(summary.summary.lines_removed,1);
  const helper=join(directory,'probe.kujo');
  await writeFile(helper,`from src.git import file_diff, recent_commits\nprint(to_json({"diff":file_diff(${JSON.stringify(unusual)}),"commits":recent_commits(1)}))\n`);
  const probe=run(helper,[],repo,{KUJO_MODULE_PATH:root});assert.equal(probe.status,0,probe.stderr);const detail=JSON.parse(probe.stdout);
  assert.ok(detail.diff.includes('+after'));assert.equal(detail.commits.length,1);assert.ok(detail.commits[0].endsWith('initial'));
  await assert.rejects(access(join(repo,'injected')));
  const handoff=run(join(root,'patchbrief.kujo'),['handoff','--format','json']);assert.equal(handoff.status,0,handoff.stderr);
  assert.match(JSON.parse(handoff.stdout).generated_at,/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
  const outside=run(join(root,'patchbrief.kujo'),['summarize','--format','json'],directory);
  assert.equal(outside.status,1);assert.deepEqual(JSON.parse(outside.stdout),{error:true,message:'Not a git repository. Run patchbrief inside a git repo.'});
  // A tracked file named HEAD must not make the revision argument ambiguous.
  const literalRepo=await mkdtemp(join(directory,'literal-'));
  const literalGit=(...args)=>execFileSync('git',['-C',literalRepo,...args]);
  literalGit('init','-q','-b','literal');
  await writeFile(join(literalRepo,'HEAD'),'original\n');
  literalGit('add','--','HEAD');
  literalGit('-c','user.name=Test','-c','user.email=test@example.com','commit','-qm','track a literal HEAD filename');
  await writeFile(join(literalRepo,'HEAD'),'café\n++ TODO: verify the first revision\n');
  const index=await readFile(join(literalRepo,'.git','index'));
  literalGit('config','color.diff','always');
  const literalHead=run(join(root,'patchbrief.kujo'),['summarize','--format','json'],literalRepo);
  assert.equal(literalHead.status,0,literalHead.stderr);
  const literal=JSON.parse(literalHead.stdout);
  assert.deepEqual(literal.summary,{files_changed:1,lines_added:2,lines_removed:1});
  assert.ok(literal.risk_areas.some(risk=>risk.includes('Unresolved TODO')));
  assert.deepEqual(await readFile(join(literalRepo,'.git','index')),index);
  const expectedDiff=literalGit('diff','--no-color','HEAD','--');
  assert.equal(literal.analysis.diff_bytes_analyzed,expectedDiff.length);
  literalGit('remote','add','origin','https://fixture.invalid');
  const noRemotePath=run(join(root,'patchbrief.kujo'),['summarize','--format','json'],literalRepo);
  assert.equal(JSON.parse(noRemotePath.stdout).repo,literalRepo.split(/[\\/]/).at(-1));
  literalGit('remote','set-url','origin','https://fixture.invalid/group/repo.git?review=fixture#notes');
  const urlMetadata=run(join(root,'patchbrief.kujo'),['summarize','--format','json'],literalRepo);
  assert.equal(JSON.parse(urlMetadata.stdout).repo,'repo');
  literalGit('remote','set-url','origin','https://fixture.invalid/group/repo.git/');
  const trailingSlash=run(join(root,'patchbrief.kujo'),['summarize','--format','json'],literalRepo);
  assert.equal(trailingSlash.status,0,trailingSlash.stderr);
  assert.equal(JSON.parse(trailingSlash.stdout).repo,'repo');

  for (const [remote, name] of [
    ['git@fixture.invalid:project/repo.git/', 'repo'],
    ['git@[2001:db8::1]:repo.git', 'repo'],
    ['../module:part.git', 'module:part'],
  ]) {
    literalGit('remote','set-url','origin',remote);
    const named = run(join(root,'patchbrief.kujo'),['summarize','--format','json'],literalRepo);
    assert.equal(named.status,0,named.stderr);
    assert.equal(JSON.parse(named.stdout).repo,name);
  }


  // Porcelain records contain an extra source path for renames, and a staged
  // deletion followed by an untracked replacement can report one path twice.
  const recordsRepo=await mkdtemp(join(directory,'records-'));
  const recordsGit=(...args)=>execFileSync('git',['-C',recordsRepo,...args]);
  recordsGit('init','-q','-b','records');
  await writeFile(join(recordsRepo,'rename-from.txt'),'rename fixture\n');
  await writeFile(join(recordsRepo,'replace.md'),'original fixture\n');
  recordsGit('add','--','rename-from.txt','replace.md');
  recordsGit('-c','user.name=Test','-c','user.email=test@example.com','commit','-qm','track two paths');
  recordsGit('mv','--','rename-from.txt','renamed.txt');
  recordsGit('rm','--','replace.md');
  await writeFile(join(recordsRepo,'replace.md'),'replacement outside the index\n');
  const records=run(join(root,'patchbrief.kujo'),['handoff','--format','json'],recordsRepo);
  assert.equal(records.status,0,records.stderr);
  assert.deepEqual(JSON.parse(records.stdout).files,['renamed.txt','replace.md']);

  // An unborn working tree compares the current contents of tracked paths to the empty tree.
  const initialRepo=await mkdtemp(join(directory,'unborn-'));
  execFileSync('git',['-C',initialRepo,'init','-q','-b','initial']);
  const staged=join(initialRepo,'first.txt');
  await writeFile(staged,'staged line\n');
  execFileSync('git',['-C',initialRepo,'add','--','first.txt']);
  await writeFile(staged,'first line\nsecond line\n');
  const initial=run(join(root,'patchbrief.kujo'),['handoff','--format','json'],initialRepo);
  assert.equal(initial.status,0,initial.stderr);
  assert.equal(JSON.parse(initial.stdout).summary.lines_added,2);
  assert.equal(JSON.parse(initial.stdout).analysis.diff_error,false);

  const invalidCwd=run(join(root,'patchbrief.kujo'),['handoff','--format','json','--pretty'],repo,{PATCHBRIEF_CWD:join(directory,'missing-repo')});
  assert.equal(invalidCwd.status,1);
  assert.deepEqual(JSON.parse(invalidCwd.stdout),{error:true,message:'Could not open the directory specified by PATCHBRIEF_CWD.'});
  const callerCwd=run(join(root,'patchbrief.kujo'),['summarize','--format','json'],directory,{PATCHBRIEF_CWD:repo});
  assert.equal(callerCwd.status,0,callerCwd.stderr);
  assert.equal(JSON.parse(callerCwd.stdout).branch,'portable');
  const invalidIndex=join(directory,'invalid-index');await writeFile(invalidIndex,'invalid');
  const broken=run(join(root,'patchbrief.kujo'),['summarize','--format','json'],repo,{GIT_INDEX_FILE:invalidIndex});
  assert.equal(broken.status,1);assert.equal(JSON.parse(broken.stdout).message,'Failed to inspect git working tree.');
 }
 console.log('PASS: isolated VM and interpreter Git review, literal and renamed paths, unborn branches, UTF-8 counts, read-only index, UTC handoff and error contracts');
} finally {await rm(directory,{recursive:true,force:true});}
