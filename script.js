document.addEventListener('DOMContentLoaded', () => {
    // --- Constants & State ---
    const PLAIN_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const DEFAULT_KEY = "TPYBMHUQXCJIVOANREKDGSFWLZ";
    let currentSubKey = DEFAULT_KEY;

    // --- DOM Elements ---
    // Tabs
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    // Substitution Elements
    const subInput = document.getElementById('sub-input');
    const subOutput = document.getElementById('sub-output');
    const radButtons = document.getElementsByName('key-mode');
    const customKeyContainer = document.getElementById('custom-key-container');
    const customKeyInput = document.getElementById('custom-key-input');
    const validateKeyBtn = document.getElementById('validate-key-btn');
    const randomKeyDisplay = document.getElementById('random-key-display');
    const defaultKeyDisplay = document.getElementById('default-key-display');
    const currentKeyValue = document.getElementById('current-key-value');

    // Rail Fence Elements
    const railInput = document.getElementById('rail-input');
    const railOutput = document.getElementById('rail-output');
    const railKeyInput = document.getElementById('rail-key');
    const railVisual = document.getElementById('rail-visual');
    const numBtns = document.querySelectorAll('.num-btn');

    // Action Buttons
    const subEncryptBtn = document.getElementById('sub-encrypt-btn');
    const subDecryptBtn = document.getElementById('sub-decrypt-btn');
    const railEncryptBtn = document.getElementById('rail-encrypt-btn');
    const railDecryptBtn = document.getElementById('rail-decrypt-btn');
    const copyBtns = document.querySelectorAll('.copy-btn');

    // --- Tab Switching Logic ---
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active to current
            btn.classList.add('active');
            const tabId = btn.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
        });
    });

    // --- Cipher Algorithms: Substitution ---

    function createSubDict(plain, cipher) {
        let encrypt = {};
        let decrypt = {};
        for (let i = 0; i < plain.length; i++) {
            encrypt[plain[i]] = cipher[i];
            decrypt[cipher[i]] = plain[i];
        }
        return { encrypt, decrypt };
    }

    function processSubText(text, mapping) {
        let result = [];
        for (let char of text) {
            let upper = char.toUpperCase();
            if (mapping[upper]) {
                result.push(mapping[upper]);
            } else {
                result.push(char);
            }
        }
        return result.join("");
    }

    function generateRandomKey() {
        let arr = PLAIN_ALPHABET.split('');
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr.join("");
    }

    // --- Cipher Algorithms: Rail Fence ---

    function railEncrypt(text, key) {
        if (key < 2) return text;
        let rail = Array.from({ length: key }, () => Array(text.length).fill('\n'));
        let dirDown = false;
        let row = 0, col = 0;

        for (let i = 0; i < text.length; i++) {
            if (row === 0 || row === key - 1) dirDown = !dirDown;
            rail[row][col++] = text[i];
            dirDown ? row++ : row--;
        }

        let result = [];
        for (let i = 0; i < key; i++) {
            for (let j = 0; j < text.length; j++) {
                if (rail[i][j] !== '\n') result.push(rail[i][j]);
            }
        }
        return result.join("");
    }

    function railDecrypt(cipher, key) {
        if (key < 2) return cipher;
        let rail = Array.from({ length: key }, () => Array(cipher.length).fill('\n'));
        let dirDown = null;
        let row = 0, col = 0;

        // Mark spots with *
        for (let i = 0; i < cipher.length; i++) {
            if (row === 0) dirDown = true;
            if (row === key - 1) dirDown = false;
            rail[row][col++] = '*';
            dirDown ? row++ : row--;
        }

        // Fill cipher text
        let index = 0;
        for (let i = 0; i < key; i++) {
            for (let j = 0; j < cipher.length; j++) {
                if (rail[i][j] === '*' && index < cipher.length) {
                    rail[i][j] = cipher[index++];
                }
            }
        }

        // Read zig zag
        let result = [];
        row = 0; col = 0;
        for (let i = 0; i < cipher.length; i++) {
            if (row === 0) dirDown = true;
            if (row === key - 1) dirDown = false;
            if (rail[row][col] !== '\n') {
                result.push(rail[row][col]);
                col++;
            }
            dirDown ? row++ : row--;
        }
        return result.join("");
    }

    function visualizeRail(text, key) {
        if (!text) {
            railVisual.textContent = "";
            return;
        }
        if (key < 2) {
            railVisual.textContent = text;
            return;
        }

        let rail = Array.from({ length: key }, () => Array(text.length).fill('.'));
        let dirDown = false;
        let row = 0, col = 0;

        for (let i = 0; i < text.length; i++) {
            if (row === 0 || row === key - 1) dirDown = !dirDown;
            rail[row][col++] = text[i];
            dirDown ? row++ : row--;
        }

        let output = "";
        for (let i = 0; i < key; i++) {
            output += rail[i].join("") + "\n";
        }
        railVisual.textContent = output;
    }

    // --- Event Listeners: Substitution ---

    // Radio Buttons
    radButtons.forEach(radio => {
        radio.addEventListener('change', (e) => {
            const val = e.target.value;
            customKeyContainer.classList.add('hidden');
            randomKeyDisplay.classList.add('hidden');
            defaultKeyDisplay.classList.add('hidden');

            if (val === 'default') {
                currentSubKey = DEFAULT_KEY;
                defaultKeyDisplay.classList.remove('hidden');
            } else if (val === 'custom') {
                customKeyContainer.classList.remove('hidden');
            } else if (val === 'random') {
                currentSubKey = generateRandomKey();
                currentKeyValue.textContent = currentSubKey;
                randomKeyDisplay.classList.remove('hidden');
            }
        });
    });

    // Validate Custom Key
    validateKeyBtn.addEventListener('click', () => {
        const input = customKeyInput.value.toUpperCase();
        if (input.length !== 26) {
            alert("คีย์ต้องมีความยาว 26 ตัวอักษร");
            return;
        }
        const unique = new Set(input).size;
        if (unique !== 26) {
            alert("คีย์ห้ามมีตัวอักษรซ้ำกัน");
            return;
        }
        if (!/^[A-Z]+$/.test(input)) {
            alert("คีย์ต้องเป็นตัวอักษร A-Z เท่านั้น");
            return;
        }

        currentSubKey = input;
        alert("บันทึกคีย์เรียบร้อยแล้ว: " + currentSubKey);
    });

    // Sub Encrypt/Decrypt
    subEncryptBtn.addEventListener('click', () => {
        const text = subInput.value;
        if (!text) return;
        const dict = createSubDict(PLAIN_ALPHABET, currentSubKey);
        subOutput.value = processSubText(text, dict.encrypt);
    });

    subDecryptBtn.addEventListener('click', () => {
        const text = subInput.value;
        if (!text) return;
        const dict = createSubDict(PLAIN_ALPHABET, currentSubKey);
        subOutput.value = processSubText(text, dict.decrypt);
    });

    // --- Event Listeners: Rail Fence ---

    function validateRailKey() {
        const textLen = railInput.value.length;
        let val = parseInt(railKeyInput.value);
        const warningEl = document.getElementById('rail-warning');

        if (textLen > 0 && val > textLen) {
            warningEl.classList.remove('hidden');
        } else {
            warningEl.classList.add('hidden');
        }
    }

    // Number Inputs
    numBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const isPlus = this.classList.contains('plus');
            let val = parseInt(railKeyInput.value);
            if (isPlus) val++;
            else val--;

            if (val < 2) val = 2;
            railKeyInput.value = val;

            validateRailKey();
            // Auto update visual if text exists
            visualizeRail(railInput.value, val);
        });
    });

    railKeyInput.addEventListener('change', () => {
        let val = parseInt(railKeyInput.value);
        if (val < 2) val = 2;
        railKeyInput.value = val;
        validateRailKey();
        visualizeRail(railInput.value, val);
    });

    // Live Visualisation
    railInput.addEventListener('input', () => {
        const val = parseInt(railKeyInput.value);
        validateRailKey();
        visualizeRail(railInput.value, val);
    });

    // Rail Encrypt/Decrypt
    railEncryptBtn.addEventListener('click', () => {
        const text = railInput.value;
        const key = parseInt(railKeyInput.value);
        if (!text) return;
        railOutput.value = railEncrypt(text, key);
        visualizeRail(text, key);
    });

    railDecryptBtn.addEventListener('click', () => {
        const text = railInput.value;
        const key = parseInt(railKeyInput.value);
        if (!text) return;
        railOutput.value = railDecrypt(text, key);
    });

    // --- Utilities ---
    copyBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const targetId = this.previousElementSibling.id;
            const targetEl = document.getElementById(targetId);

            targetEl.select();
            document.execCommand('copy');

            // Visual feedback
            const originalText = this.textContent;
            this.textContent = '✔️';
            setTimeout(() => {
                this.textContent = originalText;
            }, 1500);
        });
    });
});
