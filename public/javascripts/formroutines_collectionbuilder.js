////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// liest Artikel mit type = 1 (quote), sucht span class=blendout (mehrere pro article), 
// wenn blendout(s) vorhanden, Schiebeschalter statt Stern neben Link, clickkbar zum expandieren der blendouts
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setSpanAtBlendOut() {
    let targets = document.getElementsByClassName("secttext");
    // über die secttexts loopen 
    for(var i = 0; i < targets.length; i++) {
        // gibt es blendouts?
        let blendouts = targets[i].getElementsByClassName("blendout");
        if (blendouts.length > 0){
            const newSpan = document.createElement("span");
            const newContent =  document.createTextNode("*");
            newSpan.classList.add("star");
            newSpan.appendChild(newContent);
            // Event Listener zum Stern hinzufügen
            newSpan.addEventListener("click", function() {switchBlendouts(blendouts,this)});
            targets[i].insertBefore(newSpan, targets[i].firstChild );
            // wenn der rechte Nachbar des eingestzten Elements ein nodeName = BR ist, entfernen
            let suchebr = targets[i].firstChild;
            if (suchebr.nextSibling.nodeName === 'BR'){
                targets[i].removeChild(suchebr);
            }
            
        }          
    }
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Event blendet blendouts ein oder aus
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function switchBlendouts(elements,star){
    for(var i = 0; i < elements.length; i++){
        // derzeitige Klasse lesen
        if (elements[i].classList.contains("blendout") && (!elements[i].classList.contains("blendin"))){
            elements[i].classList.add("blendin");
            star.classList.add("green");
        } else if (elements[i].classList.contains("blendin") && elements[i].classList.contains("blendout") ){
            elements[i].classList.remove("blendin");
            star.classList.remove("green");
        }
    }
}