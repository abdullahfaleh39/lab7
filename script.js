const form = document.getElementById('search-form');
const results = document.getElementById('results');
const statusText = document.getElementById('status');
let requestNumber = 0;
function searchURL(query) {
    return 'https://api.unsplash.com/search/photos?per_page=12&query=' + encodeURIComponent(query);
}
function headers(key) { return { Authorization: 'Client-ID ' + key }; }
function display(data, id) {
    if (id !== requestNumber) return;
    results.replaceChildren();
    statusText.textContent = data.results.length ? 'Showing ' + data.results.length + ' images.' : 'No images found.';
    for (const photo of data.results) {
        const figure = document.createElement('figure');
        const link = document.createElement('a');
        link.href = photo.links.html + '?utm_source=cpit405_lab7&utm_medium=referral';
        link.target = '_blank'; link.rel = 'noopener noreferrer';
        const img = document.createElement('img');
        img.src = photo.urls.small;
        img.alt = photo.alt_description || 'Unsplash photo';
        img.loading = 'lazy';
        link.appendChild(img); figure.appendChild(link);
        const caption = document.createElement('figcaption');
        const author = document.createElement('a');
        author.href = photo.user.links.html + '?utm_source=cpit405_lab7&utm_medium=referral';
        author.textContent = photo.user.name;
        const source = document.createElement('a');
        source.href = 'https://unsplash.com/?utm_source=cpit405_lab7&utm_medium=referral';
        source.textContent = 'Unsplash';
        caption.append('Photo by ', author, ' on ', source);
        figure.appendChild(caption); results.appendChild(figure);
    }
}
function fail(error, id) { if (id === requestNumber) statusText.textContent = 'Search failed: ' + error.message; }
function searchXHR(url, key, id) {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url);
    xhr.setRequestHeader('Authorization', 'Client-ID ' + key);
    xhr.onload = function () {
        try {
            if (xhr.status !== 200) throw new Error('HTTP ' + xhr.status);
            display(JSON.parse(xhr.responseText), id);
        } catch (error) { fail(error, id); }
    };
    xhr.onerror = function () { fail(new Error('Network error'), id); };
    xhr.send();
}
function searchPromises(url, key, id) {
    fetch(url, {headers: headers(key)})
        .then(response => {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        })
        .then(data => display(data, id))
        .catch(error => fail(error, id));
}
async function searchAsync(url, key, id) {
    try {
        const response = await fetch(url, {headers: headers(key)});
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json();
        display(data, id);
    } catch (error) { fail(error, id); }
}
form.addEventListener('submit', function (event) {
    event.preventDefault();
    const key = document.getElementById('key').value.trim();
    const query = document.getElementById('query').value.trim();
    const id = ++requestNumber;
    results.replaceChildren();
    if (!key || !query) { statusText.textContent = 'Enter your Access Key and search term.'; return; }
    const method = event.submitter ? event.submitter.dataset.method : 'xhr';
    statusText.textContent = 'Loading images...';
    const url = searchURL(query);
    if (method === 'xhr') searchXHR(url, key, id);
    else if (method === 'promise') searchPromises(url, key, id);
    else searchAsync(url, key, id);
});
