const el = id => document.getElementById(id);
const say = text => el('msg').textContent = text;

async function refresh() {
  const { data } = await db.auth.getSession();
  el('login').hidden = !!data.session;
  el('panel').hidden = !data.session;
  if (!data.session) return;
  const folder = el('folder').value;
  const photos = await listPhotos(folder);
  el('list').replaceChildren(...photos.map(p => {
    const box = document.createElement('div'), img = new Image(), btn = document.createElement('button');
    img.src = p.url; img.alt = ''; btn.textContent = 'Delete'; btn.className = 'btn dark';
    btn.onclick = async () => {
      if (btn.textContent === 'Delete') { btn.textContent = 'Tap again to delete'; return; }
      const { error } = await db.storage.from('photos').remove([p.path]);
      say(error ? error.message : 'Photo deleted.'); refresh();
    };
    box.append(img, btn); return box;
  }));
}

// Shrinks large camera files to 2000px JPG so the site stays fast
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = bmp.width * scale; c.height = bmp.height * scale;
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(done => c.toBlob(done, 'image/jpeg', 0.82));
}

if (!db) say('Upload is not set up yet. Follow SETUP-UPLOADS.txt.');
else {
  el('login').onsubmit = async e => {
    e.preventDefault();
    const { error } = await db.auth.signInWithPassword({ email: el('email').value, password: el('password').value });
    say(error ? error.message : ''); refresh();
  };
  el('upload').onsubmit = async e => {
    e.preventDefault();
    const files = [...el('files').files], button = el('send');
    button.disabled = true;
    let done = 0, failed = 0;
    for (const file of files) {
      say(`Uploading ${done + failed + 1} of ${files.length}…`);
      try {
        const { error } = await db.storage.from('photos').upload(`${el('folder').value}/${crypto.randomUUID()}.jpg`, await shrink(file), { contentType: 'image/jpeg' });
        if (error) throw error;
        done++;
      } catch { failed++; }
    }
    say(`${done} uploaded` + (failed ? `, ${failed} failed. Try those again as JPG.` : '.'));
    button.disabled = false; e.target.reset(); refresh();
  };
  el('folder').onchange = refresh;
  el('out').onclick = async () => { await db.auth.signOut(); refresh(); };
  refresh();
}
