/* SA Hub settings.
   googleClientId / tokenServer: the same Google client and token Worker as Follow Up Cust and VSO Order (not secrets).
   allowed: who may use SA Hub. Each entry is sha256("sa-hub:" + email in lower case), so the emails themselves are not
   published in this public repo. The first entry is the owner (Wan). To add a friend, add the hash of their Gmail. */
window.HUB_CONFIG = {
  googleClientId: "257910466877-hrdm7uu70uskqnamkk3232gbefpvi92m.apps.googleusercontent.com",
  tokenServer: "https://fuc-token.mohdridzuanjasni.workers.dev",
  driveFileName: "Data SA Hub",
  driveFolderName: "SA Hub Data",
  allowed: [
    "54d70a69b774ce2d5252a1048a0d2402bf5aa69823a179bb36f8946c0d7dded5"
  ]
};
