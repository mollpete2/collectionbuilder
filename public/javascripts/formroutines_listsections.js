///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// scrollt bis zum übergebenen # Tag
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function goToTag() {
    // ERMITTELT DEN tAG OHNE #
    const hash = window.location.hash;
    const zielId = hash.substring(1);
    // finde die Sprungmarke im HTML Content
    const element = document.getElementById(zielId);
    const elementPosition = element.offsetTop;
    const windowHeight = window.innerHeight;
    // setze Cursor auf Ziel, dass Ziel in Bildmitte ist
    window.scrollTo({
        top: elementPosition - (windowHeight / 4),
        behavior: "smooth"
    })
}
