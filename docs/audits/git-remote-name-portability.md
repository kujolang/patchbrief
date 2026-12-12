# Git remote name portability

Starting revision `c27410e45ada471048fb61c5829c70e011d974f0` on `main`.

PatchBrief separates SCP-style remote authorities from paths before taking the final path component. A trailing slash on an SSH remote now produces the repository name. Local paths preserve colons in their final component, and drive-qualified Windows paths remain local paths. The `repo` field and Markdown repository label still contain a single name.

The real Git portability suite passed before and after under Kujo 1.10.0. It exercises the VM and interpreter and now covers trailing slashes on SCP-style remotes, bracketed IPv6 hosts and colons in local remote paths. `kujo test`, source checks, and the documented read-only CLI smoke commands also passed. No remote connection is needed to derive the repository name.
