const
$ = e => document.querySelector(e),
$$ = e => document.querySelectorAll(e),
doc = document.documentElement,
canvas = document.querySelector('#workspace_canvas'),
wrapper = canvas.parentNode,
context = canvas.getContext('2d');

const settings = {
    workspace: {
        initial: {
            width: 600,
            x:20,
            y:0,
        },
        scaleBounds: {
            max:20,
            min:0.05
        },
        scaleSensitivity: 10
    }
};

const workspace = new Proxy({
    x: settings.workspace.initial.x,
    y: settings.workspace.initial.y,
    scale:'initial'
}, {
    set(obj,prop,val) {
        if (['scale','x','y'].includes(prop)){
            if (!isFinite(val) || !typeof val == 'number') {
                console.warn(`workspace ${prop} must be a finite number, setting ignored`);
                return true;
            }
            if (prop == 'scale' && val <= 0) {
                console.warn('workspace scale cannot be 0 or negative, setting ignored');
                return true;
            }
        }
        return Reflect.set(obj,prop,+val);
    }
})
