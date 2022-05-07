async function init() {
  var allData = await (await fetch("data.json")).json();

  var allSchools = JSON.parse(allData["allSchools"]);
  var allProgression = JSON.parse(allData["allProgressionData"]);

  var etSchools = allSchools;//.filter(school => school["ethos"] == "INTER DENOMINATIONAL");

  var maxProg = Math.max(...allProgression.map(prog => parseInt(prog["all_institutions_absolute_rank"])));
  var minProg = Math.min(...allProgression.map(prog => parseInt(prog["all_institutions_absolute_rank"])));

  maxProg = Math.min(maxProg, 150);

  function getColor(c) {
    return c > 0.55 ? 'green' :
           c > 0.5 ? 'blue' :
           c > 0.4 ? 'yellow' :
           c > 0.3 ? 'orange' :
                      'red';
  }
  
  function getProg(school) {
    var progs = allProgression.filter(prog => prog["roll_number"] == school["roll_number"]);
    var sumProg = progs.reduce((acc, cur) => acc + parseInt(cur["all_institutions_absolute_rank"]), 0);
    var avgProg = sumProg / progs.length;
    return Math.min(avgProg, maxProg);
  }
  
  function getProgNorm(school) {
    return (getProg(school) - minProg) / (maxProg - minProg);
  }

  var heatLevels = etSchools.map(school => [
    school["latitude"], 
    school["longitude"], 
    getProgNorm(school),
    school["name"] + ": " + Math.floor(getProg(school)) + " (" + school["ethos"] + ", " + school["gender"] + ")"
  ]);
  var markers = etSchools.map(school => [school["latitude"], school["longitude"]]);

  var baseLayer = L.tileLayer(
    'http://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
      attribution: '&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18
    }
  );

  var map = new L.Map('map', {
    center: [51.505, -0.09],
    zoom: 13,
    layers: [baseLayer]
  });

  heatLevels.forEach(hl => {
    L.marker([hl[0], hl[1]], {"title": hl[3]}).addTo(map);
    L.circle([hl[0], hl[1]], {
      color: getColor(hl[2]),
      fillColor: getColor(hl[2]),
      fillOpacity: 0.5,
      radius: 10000
    }).addTo(map);
  });

  var bounds = L.latLngBounds(markers);
  map.fitBounds(bounds);
}

init();