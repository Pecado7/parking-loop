const cache='parking-loop-a94b1ca01be23c',files=["./", "booster-circle.png", "Booster_Hammer.png", "BoxBreak.mp3", "CarPick_S3C3.mp3", "cars.png", "cars23.png", "curtain.png", "dark_road.png", "draw.js", "Extra_Track_limit_booster.png", "game.js", "gameplay-booster-icon-hammer-white.png", "gameplay-booster-icon-replace-white.png", "gameplay-booster-icon-shuffle-medium-white.png", "gameplay-music-loop.mp3", "gameplay-ui-settings-icon-white.png", "garage_panel_step.png", "Grass_Left.png", "Grass_Right.png", "hidden_car_back.png", "hidden_car_front.png", "ice_05_01.png", "icon.png", "index.html", "lane-match.mp3", "LevelFail.mp3", "levels.js", "lock_0.png", "manifest.json", "play.html", "questionmark.png", "rear23.png", "Road_Exit.png", "Road_Top_Corner.png", "Road_Vertical.png", "RoadMiddleDashes.png", "Success-Complete.mp3", "UnitToTilePlacementStartSound.mp3", "UnselectableCar_1.mp3"]
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files.map(f=>new Request(new URL(f,self.location.href),{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('parking-loop-')&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const fallback=()=>caches.open(cache).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request))
 if(e.request.mode==='navigate'||e.request.destination==='script'){
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>r.ok?r:fallback()).catch(fallback))
 }else e.respondWith(fallback())
})
