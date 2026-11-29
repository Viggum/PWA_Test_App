
if ('serviceWorker' in navigator) {
    let refreshing = false;

    navigator.serviceWorker.addEventListener(
        'controllerchange', () => {
            if (refreshing) return;

            refreshing = true;
            window.location.reload();
        }
    );

    navigator.serviceWorker.register(
        'service-worker.js',
        { updateViaCache: 'none' }
    ).then(registration => {

        const button = document.getElementById('update-button');

        function showUpdate() {
            if (registration.waiting &&
                navigator.serviceWorker.controller) {
                button.hidden = false;
            }
        }

        function watchWorker(worker) {
            worker.addEventListener('statechange', showUpdate);
        }

        registration.addEventListener('updatefound', () => {
            if (registration.installing) {
                watchWorker(registration.installing);
            }
        });

        if (registration.installing) {
            watchWorker(registration.installing);
        }

        button.addEventListener('click', () => {
            registration.waiting?.postMessage('SKIP_WAITING');
        });

        showUpdate();

        registration.update().catch(console.warn);

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                registration.update().catch(console.warn);
            }
        });
    }).catch(console.error);
}
