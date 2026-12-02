/* Router and boot. Loaded last. */
function route(){
  const h=location.hash.slice(1);
  if(h==='zap')TESTS.find(x=>x.zap).gamesMenu();
  else if(!h)home();
}
window.addEventListener('hashchange',route);
$('#home').onclick=home;
route();
