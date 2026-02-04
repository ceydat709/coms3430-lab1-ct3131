const keyboardFrequencyMap = {
    '90': 261.625565300598634,  //Z - C
    '83': 277.182630976872096, //S - C#
    '88': 293.664767917407560,  //X - D
    '68': 311.126983722080910, //D - D#
    '67': 329.627556912869929,  //C - E
    '86': 349.228231433003884,  //V - F
    '71': 369.994422711634398, //G - F#
    '66': 391.995435981749294,  //B - G
    '72': 415.304697579945138, //H - G#
    '78': 440.000000000000000,  //N - A
    '74': 466.163761518089916, //J - A#
    '77': 493.883301256124111,  //M - B
    '81': 523.251130601197269,  //Q - C
    '50': 554.365261953744192, //2 - C#
    '87': 587.329535834815120,  //W - D
    '51': 622.253967444161821, //3 - D#
    '69': 659.255113825739859,  //E - E
    '82': 698.456462866007768,  //R - F
    '53': 739.988845423268797, //5 - F#
    '84': 783.990871963498588,  //T - G
    '54': 830.609395159890277, //6 - G#
    '89': 880.000000000000000,  //Y - A
    '55': 932.327523036179832, //7 - A#
    '85': 987.766602512248223,  //U - B
}

const noteColor = {
    '90': '#FF6B7B',  
    '83': '#4ECDC4', 
    '88': '#45B7D1',  
    '68': '#FFA07A',
    '67': '#98D8C8',  
    '86': '#F7DC6F',  
    '71': '#BB8FCE', 
    '66': '#85C1E2',  
    '72': '#F8B739', 
    '78': '#6C5CE7',  
    '74': '#FD79A8', 
    '77': '#FDCB6E',  
    '81': '#E17055', 
    '50': '#74B9FF', 
    '87': '#A29BFE', 
    '51': '#55EFC4', 
    '69': '#FF7675', 
    '82': '#00B894',  
    '53': '#00CEC9', 
    '84': '#0984E3', 
    '54': '#B2BEC3', 
    '89': '#DFE6E9',  
    '55': '#FAB1A0', 
    '85': '#FD79A8', 
}

document.addEventListener("DOMContentLoaded", function () {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    window.addEventListener('keydown', keyDown, false);
    window.addEventListener('keyup', keyUp, false);

    activeOscillators = {}

    const globalGain = audioCtx.createGain(); //this will control the volume of all notes
    globalGain.gain.setValueAtTime(0.8, audioCtx.currentTime)
    globalGain.connect(audioCtx.destination);

    const activeKeys = {}
    let waveform = 'sine';
    const sineButton = document.getElementById('sine-button');
    const sawtoothButton = document.getElementById('sawtooth-button');

    sineButton. addEventListener('click', function () {
        waveform = 'sine';
        sineButton.classList.add('selected');
        sawtoothButton.classList.remove('selected');
    });

    sawtoothButton. addEventListener('click', function () {
        waveform = 'sawtooth';
        sawtoothButton.classList.add('selected');
        sineButton.classList.remove('selected');
    });


    function keyDown(event) {
        const key = (event.detail || event.which).toString();
        if (keyboardFrequencyMap[key] && !activeOscillators[key]) {
            playNote(key);
            activeKeys[key] = true;
            updateBackground();
        }
    }

    function keyUp(event) {
        const key = (event.detail || event.which).toString();
        if (keyboardFrequencyMap[key] && activeOscillators[key]) {
            const {osc, gainNode } = activeOscillators[key];

            gainNode.gain.setTargetAtTime(0, audioCtx.currentTime, 0.1);
            osc.stop(audioCtx.currentTime + 0.5);

            delete activeOscillators[key];
            delete activeKeys[key];
            updateBackground();
        }
    }

    function playNote(key) {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();        
        osc.frequency.setValueAtTime(keyboardFrequencyMap[key], audioCtx.currentTime)
        osc.type = waveform //choose your favorite waveform
        
        const numVoices = Object.keys(activeOscillators).length + 1;
        const voiceGain = 1 / numVoices * 0.5;

        gainNode.gain.setValueAtTime(0.0001, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(voiceGain, audioCtx.currentTime + 0.02);

        osc.connect(gainNode);
        gainNode.connect(globalGain);

        osc.start(audioCtx.currentTime + 0.001);
        activeOscillators[key] = { osc: osc, gainNode: gainNode };
      }

      function updateBackground() {
        const pressedKeys = Object.keys(activeKeys);
        const num = pressedKeys.length;

        if (num === 0) {
            document.body.style.background = 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)';
        } else if (num === 1) {
            const color = noteColor[pressedKeys[0]];
            document.body.style.background= `linear-gradient(135deg, ${color} 0%, ${color} 100%)`;
        } else {
            const colors = pressedKeys.map(key => noteColor[key]);
            const gradient = colors.map((color, i) => {
                const percent = (i/(colors.length - 1)) * 100;
                return `${color} ${percent}%`;
            }).join(', ');
            document.body.style.background = `linear-gradient(135deg, ${gradient})`;
        }
      }
})