///////////////////////////////////////////////////////////////////////////////////////////////////
// holt einen Link aus The Shout und legt ihn auf der DB ab
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getshoutlink(followup){
    let url = '/getshoutlink';
    // form einlesen
    let searchform = document.getElementById("getshoutlinkform");
    if (!searchform) {
        return alert('Form nicht gefunden');
    }
    let data = new FormData(searchform);
    data.append("action", followup);
    //upload(data) per fetchAPI;
    let request = new Request(url, {
        method: 'POST',
        body: data,
        headers: {"Accept": "application/json"}
    });

    let erg = await postRequest(request);
    if (erg.rc !== 0){
        populateMultiMessages(erg.messages);
        return;
    }
    let collection = erg.collection;
    let newcollsectid = erg.newcollsectid;
    let sequence = erg.sequence;
    if (followup === 'EDIT'){
        let targeturl = "/editcollsect/" + collection + '/' + newcollsectid + '/' + sequence
        window.location.href = targeturl; 
    } else {
        // Formular initialisieren und Message anzeigen
        searchform.reset();
        populateMultiMessages(erg.messages);
    }
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// setzt Request per fetch API ab
///////////////////////////////////////////////////////////////////////////////////////////////////
async function postRequest(request) {
    const response = await fetch(request);
    return response.json();
} 
