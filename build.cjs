const fs=require('node:fs');
process.chdir(__dirname);
const files=['index.html','challenges.js','challenge-ui.js','challenge.css','_headers','game-i18n.js','messages.js','favicon.png','apple-touch-icon.png','og.png'];
fs.mkdirSync('dist',{recursive:true});
for(const f of fs.readdirSync('dist'))if(!files.includes(f))throw Error('Unexpected file in dist: '+f);
for(const f of files)fs.copyFileSync(f,'dist/'+f);
