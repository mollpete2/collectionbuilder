const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
var injectorOptions = {
    evalScripts: 'always'
    // pngFallback: 'assets/images/svg',
    // each: function (svg) {
    //     // Callback after each SVG is injected
    //     if (svg){
    //         console.log('SVG injected: ' + svg.('id'));
    //     } 
    // }
}
///////////////////////////////////////////////////////////////////////////////////
// ermöglicht in SVG Grafiken, die als <object> eingebunden click und
// slidechanged Ereignisse
///////////////////////////////////////////////////////////////////////////////////
function setupsvg() {
    Reveal.on('slidechanged', async (event) => {
        await initshownot(event);
    });
    let objects = document.getElementsByClassName('svg');
    objects.forEach(item => {
        // oberstes <section> Element ermitteln + observer auf ClassList Änderungen setzen
        // observer= wenn ClassList nicht stack present ist, alle svg auf shownot setzen
        let svganimate = JSON.parse(item.getAttribute('data-svganimate'));
        let svgDoc = item.contentDocument; // Zugriff auf das SVG-DOM
        if (svgDoc){
            let itemsshownot = svgDoc.getElementsByClassName('shownot');   
            svgDoc.addEventListener('click', async function() {
                if (itemsshownot.length > 0){
                    for (let grafik of Array.from(itemsshownot) ){
                        grafik.classList.add('fadein');
                        await wait(svganimate["data-interval"]*1);
                        grafik.classList.remove('shownot')
                        break;
                    }
                } 
            })
        }
    })
}
///////////////////////////////////////////////////////////////////////////////////
// setzt Teile der SVG Grafikvon Klasse fadein auf Klasse shownot
///////////////////////////////////////////////////////////////////////////////////
async function initshownot(event){
    let curslide =  event.currentSlide;
    let treffer = curslide.getElementsByClassName('svg');
    if (treffer.length > 0){
        for (let item of treffer ){
            let svgDoc = item.contentDocument; 
            if (svgDoc){
                let itemsfadein = svgDoc.getElementsByClassName('fadein');
                if (itemsfadein.length > 0){
                    for (let grafik of Array.from(itemsfadein) ){
                        grafik.classList.add('shownot');
                        grafik.classList.remove('fadein')
                    }
                }
            }
        }
    }
}
//////////////////////////////////////////////////////////////////////////////////
// sucht im HTML nach div Elementen mit Klasse loadinlinesvg
//////////////////////////////////////////////////////////////////////////////////
function setupinjectsvg(){
    let items = document.getElementsByClassName('inject-me');
    // Trigger the injection
    SVGInjector(items, injectorOptions, function (totalSVGsInjected) {
    // Callback after all SVGs are injected
    console.log('We injected ' + totalSVGsInjected + ' SVG(s)!');
    });
    // items.forEach(async(item) => {
    //     let datei = item.getAttribute('data-file');
    //     await loadinlineSVG(datei,item);
    // })

}
//////////////////////////////////////////////////////////////////////////////////
// sucht im HTML nach div Elementen mit Klasse loadinlinesvg
//////////////////////////////////////////////////////////////////////////////////
function setupinlinesvg(){
    let items = document.getElementsByClassName('inject-me');
    items.forEach(async(item) => {
        let datei = item.getAttribute('data-file');
        await loadinlineSVG(datei,item.id);
    })

}
///////////////////////////////////////////////////////////////////////////////////
// bindet SVG Grafiken inline in ein div ein um css wie fragment einzusetzen
///////////////////////////////////////////////////////////////////////////////////
async function loadinlineSVG(datei, containerId) {
  try {
    const url = 'http://localhost:8080/assets/images/' + datei;
    fetch(url)
    .then(response => response.text())
    .then(svgText => {
        // SVG direkt in den Container einfügen
        document.getElementById(containerId).innerHTML = svgText;
    });
  } catch (error) {
    console.error('Fehler beim Laden des SVG:', error);
  }
}