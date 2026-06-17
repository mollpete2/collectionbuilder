////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// VideoPlayer
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// alle Videos konfigurieren
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setVideoPlayers(){
    // loop over video-container
    let videocontainer = document.getElementsByClassName("film");
    Array.from(videocontainer).forEach((videoitem, i) => {
        //video
        let video = document.getElementById("video"+i);
        // scrubbing
        let isScrubbing = false;
        let wasPaused = false;
        
        //get play button
        let playPauseBtn = document.getElementById("play"+i);
        playPauseBtn.addEventListener('click', function () {
            togglePlay(i);
        }, false,
        );
        //miniButton
        let miniBtn = document.getElementById("mini"+i);
        miniBtn.addEventListener('click', function () {
            toggleMiniMode(videoitem,i);
        }, false,
        );
        //theaterBtn
        let theaterBtn = document.getElementById("theater"+i);
        theaterBtn.addEventListener('click', function () {
            toggleTheaterMode(videoitem);
        }, false,
        );
        //TimelineContainer
        let timelinecontainer = document.getElementById("timelinecontainer"+i);
        timelinecontainer.addEventListener('mousemove', function (e) {
            handleTimelineUpdate(isScrubbing,i,e);
        }, false,
        );
        timelinecontainer.addEventListener('mousedown', function (e) {
            toggleScrubbing(isScrubbing,wasPaused,i,e)
        }, false,
        );
        timelinecontainer.addEventListener('mouseup', function (e) {
            toggleScrubbing(isScrubbing,wasPaused,i,e)
        }, false,
        );

        //fullBtn
        let fullBtn = document.getElementById("full"+i);
        fullBtn.addEventListener('click', function () {
            toggleFullMode(videoitem);
        }, false,
        );
        //speedBtns
        let slowDownBtn = document.getElementById("slowdown"+i);
        slowDownBtn.addEventListener('click', function () {
            slowPlaybackSpeed(i);
        }, false,
        );
        let speedUpBtn = document.getElementById("speedup"+i);
        speedUpBtn.addEventListener('click', function () {
            speedupPlaybackSpeed(i);
        }, false,
        );
        //remove/add class paused when playPauseBtn is clicked
        let player = document.getElementById("video"+i);
        player.addEventListener('play', () => {
            videoitem.classList.remove("paused");
        })
        player.addEventListener('pause', () => {
            videoitem.classList.add("paused");
        })
        player.addEventListener('click', function () {
            togglePlay(i);
        }, false,
        );
        //Eventlistener Full
        videoitem.addEventListener("fullscreenchange", () => {
            videoitem.classList.toggle("full-screen", document.fullscreenElement);
        })
        //Eventlistener Mini
        videoitem.addEventListener("enterpictureinpicture", () => {
            videoitem.classList.add("mini-player");
        })
        videoitem.addEventListener("leavepictureinpicture", () => {
            videoitem.classList.remove("mini-player");
        })
        //Volume 
        let muteBtn = document.getElementById("mute"+i);
        muteBtn.addEventListener('click', function () {
            toggleMute(i);
        }, false,
        );
        let volumeSlider = document.getElementById("volumeslider"+i);

        volumeSlider.addEventListener("input", (e) => {
            video.volume = e.target.value;
            video.muted = e.target.value === 0;
        })
        //Eventlistener Volumechange
        video.addEventListener("volumechange", (e) => {
            volumeSlider.value = video.value;
            let level = '';
            if (video.muted || video.volume === 0) {
                volumeSlider.value = 0;
                level = "muted";
            } else if (video.volume >= .5) {
                level = "high";
            } else {
                level = "low";
            }
            videoitem.dataset.volumelevel = level;
        })
        let currentTimeElement = document.getElementById("current"+i);

        let totalTimeElement = document.getElementById("total"+i);
        video.addEventListener("loadeddata", () => {
            totalTimeElement.textContent = formatDuration(video.duration);
        });
        
        video.addEventListener("timeupdate", () => {
            currentTimeElement.textContent = formatDuration(video.currentTime)
            const percent = video.currentTime / video.duration
            timelinecontainer.style.setProperty("--progress-position", percent)

        });
        videoitem.addEventListener("keydown", e => {
            const tagName = document.activeElement.tagName.toLowerCase()
          
            if (tagName === "input") return
          
            switch (e.key.toLowerCase()) {
              case " ":
                if (tagName === "button") return
              case "k":
                togglePlay(i)
                break
              case "f":
                toggleFullMode(videoitem)
                break
              case "t":
                toggleTheaterMode(videoitem)
                break
              case "i":
                toggleMiniMode(videoitem,i)
                break
              case "m":
                toggleMute(i)
                break
              case "arrowleft":
                skip(-5,i)
                break
              case "j":
                skip(-5,i)
                break
              case "arrowright":
                skip(5,i)
                break
              case "l":
                skip(5,i)
                break
            }
          })
          
    })
}
// // Document Events
// document.addEventListener("mouseup", function (e) {
//     toggleScrubbing(isScrubbing,wasPaused,i,e)
// }, false,
// );
// document.addEventListener("mousemove", function (e) {
//     handleTimelineUpdate(isScrubbing,i,e);
// }, false,
// );


const leadingZeroFormatter = new Intl.NumberFormat(undefined, {
    minimumIntegerDigits: 2
})

const fractionFormatter = new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 2
})

function changePlaybackSpeed(cnt) {
    let video = document.getElementById("video"+cnt);
    let speedBtn = document.getElementById("speed"+cnt);
    let newPlaybackRate = video.playbackRate + .10;
    if (newPlaybackRate > 2) newPlaybackRate = .90;
    video.playbackRate = newPlaybackRate;
    speedBtn.textContent = `${fractionFormatter.format(newPlaybackRate)}x` ;
}

function slowPlaybackSpeed(cnt) {
    let speeddisplay = document.getElementById("speeddisplay"+cnt);
    let video = document.getElementById("video"+cnt);
    let newPlaybackRate = video.playbackRate - .10;
    if (newPlaybackRate < .10) newPlaybackRate = .90;
    video.playbackRate = newPlaybackRate;
    speeddisplay.textContent = `${fractionFormatter.format(newPlaybackRate)}x` ;
}

function speedupPlaybackSpeed(cnt) {
    let speeddisplay = document.getElementById("speeddisplay"+cnt);
    let video = document.getElementById("video"+cnt);
    let newPlaybackRate = video.playbackRate + .10;
    if (newPlaybackRate > 2 ) newPlaybackRate = .90;
    video.playbackRate = newPlaybackRate;
    speeddisplay.textContent = `${fractionFormatter.format(newPlaybackRate)}x` ;
}

function formatDuration(time) {
    const seconds = Math.floor(time % 60);
    const minutes = Math.floor(time / 60) % 60;
    const hours = Math.floor(time / 3600);
    if (hours === 0) {
        return `${minutes}:${leadingZeroFormatter.format(seconds)}`
    } else {
        return `${hours}:${leadingZeroFormatter.format(minutes)}:${leadingZeroFormatter.format(seconds)}`
    }
}

function toggleMute(cnt) {
    let video = document.getElementById("video"+cnt);
    video.muted = !video.muted;
}

function togglePlay(cnt) {
    let video = document.getElementById("video"+cnt);
    video.paused ? video.play() : video.pause();
}

function toggleTheaterMode(item) {
    item.classList.toggle("theater");
}

function toggleMiniMode(item,cnt) {
    let videoitem = document.getElementById("video"+cnt);
    if (item.classList.contains("mini-player")){
        item.exitPictureInPicture();
    } else {
        videoitem.requestPictureInPicture();
    }
}

function toggleFullMode(item) {
    if (document.fullscreenElement == null){
        item.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
    
}

function skip(duration,cnt) {
    let video = document.getElementById("video"+cnt);
    video.currentTime += duration
  }

function handleTimelineUpdate(isScrubbing,cnt,e) {
    let timelinecontainer = document.getElementById("timelinecontainer"+cnt);
    const rect = timelinecontainer.getBoundingClientRect();
    const percent = Math.min(Math.max(0, e.x - rect.x), rect.width) / rect.width;
    timelinecontainer.style.setProperty("--preview-position", percent);

    if (isScrubbing) {
        e.preventDefault();
        timelinecontainer.style.setProperty("--progress-position", percent);
    }
}

function toggleScrubbing(isScrubbing,wasPaused,cnt,e) {
    let timelinecontainer = document.getElementById("timelinecontainer"+cnt);
    let videocontainer = document.getElementById("film-"+cnt);
    let video = document.getElementById("video"+cnt);
    const rect = timelinecontainer.getBoundingClientRect();
    const percent = Math.min(Math.max(0, e.x - rect.x), rect.width) / rect.width;
    isScrubbing = (e.buttons & 1) === 1;
    videocontainer.classList.toggle("scrubbing", isScrubbing);
    if (isScrubbing) {
        wasPaused = video.paused;
        video.pause();
    } else {
        video.currentTime = percent * video.duration;
        if (!wasPaused) video.play();
    }
    handleTimelineUpdate(isScrubbing,cnt,e);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// liest Artikel mit type = 1 (quote), sucht span class=blendout (mehrere pro article), 
// wenn blendout(s) vorhanden, Schiebeschalter statt Stern neben Link, clickkbar zum expandieren der blendouts
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setSpanAtBlendOut() {
    let targets = document.getElementsByClassName("blend");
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
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// schaltet <section> auf contenteditable="true" 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setSectionsEditable() {
    let targets = document.querySelectorAll('.froala');
    // über die sections loopen 
    for(var i = 0; i < targets.length; i++) {
        // Initialisieren
        //const id = targets[i].id;
        // editierbar schalten
        targets[i].addEventListener('dblclick', function() {
            // Initialisierungen
            const editsegment = this;
            const contentold = this.innerHTML;
            let contentoldbtn = '';
            // Prüfen, ob der Editor bereits initialisiert wurde
            if (!this.classList.contains('fr-inline')) {
                const frcnt = this.id;
                var editor = new FroalaEditor('#'+frcnt, {
                    // Ihre Optionen hier, z.B. Inline-Modus
                    toolbarInline: true,
                    charCounterCount: false,
                    wordCounterCount: false,
                    spellcheck: false,
                    // Automatischer Fokus nach der Initialisierung
                    events: {
                        'initialized': function() {
                        this.events.focus();
                        // Editsegment merken
                        contentoldbtn = editsegment.innerHTML;
                        }
                    }
                });
                // Save Button-Element erstellen
                const meinSaveButton = document.createElement('button');
                meinSaveButton.type = 'button'; // Verhindert Standard-Formular-Verhalten
                meinSaveButton.className = 'savebutton froalabutton'; // Für Styling

                // Save Bild-Element erstellen
                const meinSaveBild = document.createElement('img');
                meinSaveBild.src = '/assets/images/diskette_1.svg'; 
                meinSaveBild.alt = 'Änderungen sichern'; 
                meinSaveBild.style.width = '48px'; 
                meinSaveBild.style.height = '48px'; 

                // Save Bild in den Button einfügen
                meinSaveButton.appendChild(meinSaveBild);

                // Save Button einfügen
                this.appendChild(meinSaveButton);

                 // Cancel Button-Element erstellen
                const meinCancelButton = document.createElement('button');
                meinCancelButton.type = 'button'; // Verhindert Standard-Formular-Verhalten
                meinCancelButton.className = 'cancelbutton froalabutton'; // Für Styling

                // Cancel Bild-Element erstellen
                const meinCancelBild = document.createElement('img');
                meinCancelBild.src = '/assets/images/cancel_button_1.svg'; 
                meinCancelBild.alt = 'Änderungen verwerfen'; 
                meinCancelBild.style.width = '48px'; 
                meinCancelBild.style.height = '48px'; 

                // Cancel Bild in den Button einfügen
                meinCancelButton.appendChild(meinCancelBild);

                // Cancel Button einfügen
                this.appendChild(meinCancelButton);
                
                


                // Event Listener zum Save Button hinzufügen
                meinSaveButton.addEventListener('click', async function() {
                    // keine Änderungen = Editor entfernen, sonst Speicherung anstossen
                    if (contentoldbtn !== editsegment.innerHTML){
                        // Änderungen vorhanden = Speicherung, anschließend Editor destroyen + Buttons entfernen
                        const rcsavetext = await saveText(editsegment);
                        if (rcsavetext.rc === 0){
                           window.alert("Änderungen gespeichert!");
                           buttonsremove(editsegment);
                           editordestroy(editor); 
                        }
                    } else {
                        // keine Änderungen = Editor destroyen + Buttons entfernen
                        buttonsremove(editsegment);
                        editordestroy(editor);
                    } 
                });

                // Event Listener zum Cancel Button hinzufügen
                meinCancelButton.addEventListener('click', function() {
                    if (contentoldbtn !== editsegment.innerHTML){
                        let bestatigung = window.confirm("Möchten Sie die Änderungen verwerfen?");
                        if (bestatigung) {
                        // Der Benutzer hat auf "OK" (Ja) geklickt
                        buttonsremove(editsegment);
                        editordestroy(editor);
                        // wiederherstellen alter Zustand
                        editsegment.innerHTML = contentold;
                        } 
                    } else {
                        buttonsremove(editsegment);
                        editordestroy(editor);
                    }
                });
            }
        });
    }
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// zerstört die Instanz des Editors
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function editordestroy(editor){
    editor.destroy();
}

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// entfernt die Buttons des Editors
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function buttonsremove(segment){
    let buttons = segment.querySelectorAll('.froalabutton');
    for(var i = 0; i < buttons.length; i++) {
        buttons[i].remove();
    }
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sichert das Feld auf der DB
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function saveText(segment){
    return new Promise(async (resolve) => {
        let url = '/updatetext/';
        let id = segment.dataset.textid;
        let spras = segment.dataset.spras;
        let feld = segment.dataset.field;
        let text = segment.querySelector('.fr-element').innerHTML;
        // form aufbauen
        let data = new FormData();
        data.append('id',id);
        data.append('spras',spras);
        data.append(feld,text);
        //upload(data) per fetchAPI;
        let request = new Request(url, {
            method: 'POST',
            body: data,
            headers: {"Accept": "application/json"}
        });

        const response = await fetch(request);
        const result = await response.json();

        return resolve(result);
    })

}