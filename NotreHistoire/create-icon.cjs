const fs=require('fs');
const sharp=require('sharp');
const pngToIco=require('png-to-ico');
const html=fs.readFileSync('index.html','utf8');
const match=html.match(/id="avatar" src="data:image\/jpeg;base64,([^"]+)"/);
if(!match) throw new Error('Photo de profil par défaut introuvable dans index.html');
const image=Buffer.from(match[1],'base64');
(async()=>{await sharp(image).resize(256,256,{fit:'contain'}).png().toFile('icon.png');fs.writeFileSync('icon.ico',await pngToIco('icon.png'));})().catch(err=>{console.error(err);process.exit(1)});
