if (window.lampaTelegramFavorites) return;
window.lampaTelegramFavorites = true;

var cursorKey = "lampa_telegram_favorites_cursor";
var busy = false;
var timer = null;

function hasFavorite(card) {
    return (Lampa.Favorite.all().like || []).some(function (entry) {
        return entry && String(entry.id) === String(card.id) &&
            (entry.source || "tmdb") === "tmdb" && !entry.name && entry.type !== "tv";
    });
}

function acknowledgeFavorites(sequences, cursor) {
    var xhr = new XMLHttpRequest();
    busy = true;
    xhr.onloadend = function () {
        busy = false;
        if (xhr.status === 200) Lampa.Storage.set(cursorKey, cursor);
    };
    try {
        xhr.open("POST", queueUrl, true);
        xhr.timeout = 8000;
        xhr.setRequestHeader("Content-Type", "text/plain");
        xhr.send(JSON.stringify(sequences));
    } catch (error) { busy = false; }
}

function syncFavorites() {
    if (busy || !window.Lampa || !Lampa.Favorite || !Lampa.Storage) return;
    var cursor = Number(Lampa.Storage.get(cursorKey, 0)) || 0;
    var xhr = new XMLHttpRequest();
    busy = true;
    xhr.onloadend = function () {
        busy = false;
        if (xhr.status !== 200) return;
        var rows;
        try { rows = JSON.parse(xhr.responseText); } catch (error) { return; }
        if (!Array.isArray(rows)) return;
        var confirmed = [];
        for (var i = 0; i < rows.length; i++) {
            var row = rows[i];
            var card = row.card;
            if (!card || card.type !== "movie" || card.source !== "tmdb" || !(row.seq > 0)) break;
            try {
                if (!hasFavorite(card)) Lampa.Favorite.add("like", card);
                if (!hasFavorite(card)) break;
            } catch (error) { break; }
            confirmed.push(row.seq);
            cursor = Math.max(cursor, row.seq);
        }
        if (confirmed.length) acknowledgeFavorites(confirmed, cursor);
    };
    try {
        xhr.open("GET", queueUrl + "?after=" + cursor, true);
        xhr.timeout = 8000;
        xhr.send();
    } catch (error) { busy = false; }
}

function start() {
    if (timer !== null) return;
    syncFavorites();
    timer = setInterval(syncFavorites, 20000);
}

if (window.appready) start();
else if (window.Lampa && Lampa.Listener) {
    Lampa.Listener.follow("app", function (event) {
        if (event.type === "ready") start();
    });
}
