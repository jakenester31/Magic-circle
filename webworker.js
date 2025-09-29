onmessage = function(e) {
    console.log(e);
    switch (e.data.type) {
        case 'start':
            start();
        break;
    }
}