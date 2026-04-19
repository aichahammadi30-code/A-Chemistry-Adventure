// 1. GLOBAL VARIABLES AND DATA
let player, cursors, mendeleev, dialogueText, objectiveText, mendeleevPortrait, dialogueBox, continueBtn;
let isTalking = false;
let questStarted = false;
let compoundsSorted = 0;
const compounds = [
    { name: 'NaCl', type: 'Ionic' },
    { name: 'CO2', type: 'Covalent' },
    { name: 'H2O', type: 'Covalent' },
    { name: 'MgO', type: 'Ionic' },
    { name: 'CH4', type: 'Covalent' },
    { name: 'LiF', type: 'Ionic' },
    { name: 'HCl', type: 'Covalent' },
    { name: 'KBr', type: 'Ionic' },
    { name: 'O2', type: 'Covalent' },
];
let currentCompound;
let compoundSprite;
let helpTextTop, helpTextBottom;
let compoundPool = [];
let canLeaveLab = false;
let cyanideUI;


class TitleScene extends Phaser.Scene {
    constructor() {
        super('TitleScene');
    }

    preload() {
        // Preload the MainLab floor
        this.load.image('background', 'assets/background.png');
    }

    create() {
    this.cameras.main.fadeIn(1000, 0, 0, 0); 

    // Background - Removed .setTint() so it is bright
    this.bg = this.add.tileSprite(0, 0, 800, 600, 'background').setOrigin(0, 0).setScale(4);

    // REMOVED: The black rectangle "blur" is gone!

    this.add.text(400, 220, "A CHEMISTRY ADVENTURE\nIN THE UAE", {
        fontSize: '48px',
        fill: '#00ffff',
        fontStyle: 'bold',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 10
    }).setOrigin(0.5);

    let playBtn = this.add.text(400, 400, " PLAY GAME ", {
        fontSize: '32px',
        fill: '#ffffff',
        backgroundColor: '#aa0000',
        padding: { x: 30, y: 15 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    playBtn.on('pointerdown', () => {
    this.cameras.main.fadeOut(1000, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
        // FORCE the scene to stop and remove all its objects
        this.scene.stop('TitleScene'); 
        this.scene.start('MainLab'); 
    });
});
}

    update() {
        // This moves the background tile sprite slowly to the top-left
        // creating a "living" blurred background effect
        if (this.bg) {
            this.bg.tilePositionX += 0.5;
            this.bg.tilePositionY += 0.5;
        }
    }
}

// 2. MAIN LAB CLASS
class MainLab extends Phaser.Scene {
    constructor() {
        super('MainLab');
    }

    preload() {
        this.load.spritesheet('player_sheet', 'assets/player.png', { frameWidth: 32, frameHeight: 32 });
        this.load.image('mendeleev_img', 'assets/player_actions.png');
        this.load.image('lab_floor', 'assets/floor.png');
        this.load.image('desk', 'assets/desk.png');
        this.load.image('computer', 'assets/computer.png');
        this.load.image('chair', 'assets/chair.png');
        this.load.image('rug', 'assets/green_rug.png');
        this.load.image('periodic_table', 'assets/periodic_table.png');
        this.load.image('solar_panel', 'assets/solar_panel.png');
        this.load.image('flask_green', 'assets/flask_green.png');
        this.load.image('plant_1', 'assets/plant_snake.png');
        this.load.image('plant_2', 'assets/plant_monstera.png');
        this.load.image('books', 'assets/book_stack.png');
        this.load.image('chalkboard', 'assets/chalkboard.png');
        this.load.image('big_table', 'assets/big_table.png');
        this.load.image('medium_table', 'assets/medium_table.png');
        this.load.image('small_table', 'assets/small_table.png');
        this.load.image('exit_door', 'assets/exit_door.png');
        this.load.image('entrance_door', 'assets/entrance_door.png');
    }

create() {
    // 1. CLEAR THE SLATE
    // This removes any "blur," "fade," or "tint" left by the previous scene
    this.cameras.main.resetFX(); 
    
    // 2. FORCED FADE IN
    // This tells the camera to become fully visible over 500ms
    this.cameras.main.fadeIn(500, 0, 0, 0);

    // 3. RESET GLOBAL FLAGS
    isTalking = false;
    questStarted = false;
    compoundsSorted = 0;
    canLeaveLab = false;
    player = null;
    cursors = null;

    // 4. FLOOR SETUP (BRIGHT & CLEAR)
    // Using a local variable ensures we don't accidentally reuse a tinted global one
    let labFloor = this.add.tileSprite(0, 0, 800, 600, 'lab_floor')
    .setOrigin(0, 0)
    .setScale(4)
    .setDepth(-10);

// This will make the floor tiles look sharp instead of fuzzy
labFloor.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    
    this.add.image(400, 340, 'rug').setScale(0.9).setDepth(-5);

    // ... continue with the rest of your furniture ...


        // ... (Keep the rest of your furniture and physics code exactly as it was)

        // --- 2. WALL DECOR & SHADOWS ---
        this.add.rectangle(584, 94, 280, 170, 0x000000, 0.3).setDepth(-3); // Shadow
        this.add.image(580, 110, 'chalkboard').setScale(1.3).setDepth(-2);
        
        this.add.rectangle(284, 54, 170, 120, 0x000000, 0.3).setDepth(-3); // Shadow
        this.add.image(260, 115, 'small_table').setScale(0.7).setDepth(-2);
        this.add.image(260, 50, 'periodic_table').setScale(0.32).setDepth(-1); 

        this.add.image(797, 365, 'exit_door').setScale(0.5).setDepth(-2);
        this.add.image(65, 20, 'entrance_door').setScale(0.7).setDepth(-2);

        // --- 3. TABLES & PLANTS ---
        this.add.image(700, 200, 'big_table').setScale(0.6).setDepth(-1);
        this.add.image(615, 170, 'plant_1').setScale(0.4).setDepth(1);
        this.add.image(120, 500, 'medium_table').setScale(0.8).setDepth(-1);
        this.add.image(233, 530, 'plant_2').setScale(0.4).setDepth(1);
        this.add.image(680, 510, 'solar_panel').setScale(1.3).setDepth(1);

        // --- 4. MAIN WORKSTATION ---
        let desk = this.physics.add.staticImage(400, 300, 'desk').setScale(1.1);
        desk.body.setSize(180, 40).setOffset(0, 20); 
        this.add.image(400, 240, 'computer').setScale(0.5).setDepth(2);
        this.add.image(470, 350, 'chair').setScale(0.6).setDepth(1);
        this.add.image(345, 265, 'flask_green').setScale(0.25).setDepth(11);
        this.add.image(730, 530, 'books').setScale(0.3).setDepth(11);

        // --- 5. CHARACTERS ---
// --- 5. CHARACTERS ---
// CHANGED: Using staticImage and the new key 'mendeleev_img'
 mendeleev = this.physics.add.staticImage(380, 360, 'mendeleev_img').setScale(4);
    mendeleev.texture.setFilter(Phaser.Textures.FilterMode.NEAREST); // Essential for sharpness

player = this.physics.add.sprite(100, 100, 'player_sheet', 0).setScale(4).setCollideWorldBounds(true);
// This line kills the blur for the Player
player.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);

player.body.setSize(20, 20, true);

        // --- 6. UI LAYERS (Reset visibility and text here) ---
        dialogueBox = this.add.rectangle(400, 530, 800, 150, 0x000000).setAlpha(0.8).setStrokeStyle(2, 0xffff00).setDepth(150).setVisible(false);
        // CHANGED: Mendeleev Portrait is now a static image, not a sprite
mendeleevPortrait = this.add.image(680, 430, 'mendeleev_img').setScale(8).setDepth(175).setVisible(false);
        
        // Ensure dialogueText is empty at start
        dialogueText = this.add.text(20, 500, '', { fontSize: '18px', fill: '#ffff00', wordWrap: { width: 550 }, fontStyle: 'bold' }).setDepth(200);
        dialogueText.setText(""); 

        continueBtn = this.add.text(750, 570, 'CONTINUE >', { fontSize: '18px', fill: '#00ff00', backgroundColor: '#222222', padding: {x:10, y:5} }).setOrigin(1, 1).setInteractive({ useHandCursor: true }).setDepth(201).setVisible(false);
        
       // Check if objectiveText already exists before creating a new one
        if (objectiveText) {
            objectiveText.setText('Objective: Talk to Mendeleev');
            objectiveText.setVisible(true);
        } else {
            objectiveText = this.add.text(780, 20, 'Objective: Talk to Mendeleev', { 
                fontSize: '20px', 
                fill: '#ffff00', 
                backgroundColor: '#000000', 
                padding: { x: 10, y: 5 }, 
                fontStyle: 'bold' 
            }).setOrigin(1, 0).setDepth(100);
        }

        helpTextTop = this.add.text(400, 20, "HINT: Metal + Non-Metal = Ionic | Non-Metal + Non-Metal = Covalent", { fontSize: '16px', fill: '#00ff00', backgroundColor: '#000000', padding: { x: 5, y: 5 }, fontStyle: 'italic' }).setOrigin(0.5, 0).setDepth(3001).setVisible(false);
        helpTextBottom = this.add.text(400, 560, "[ Press 1 for COVALENT ]   |   [ Press 2 for IONIC ]", { fontSize: '20px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 10, y: 10 }, fontStyle: 'bold' }).setOrigin(0.5, 1).setDepth(3001).setVisible(false);

        // --- 7. ANIMATIONS ---
        // (Animations only need to be created once, but they don't hurt here)
        if (!this.anims.exists('player_walk')) {
            this.anims.create({ key: 'player_walk', frames: this.anims.generateFrameNumbers('player_sheet', { start: 1, end: 3 }), frameRate: 10, repeat: -1 });
            this.anims.create({ key: 'player_idle', frames: [{ key: 'player_sheet', frame: 0 }], frameRate: 10 });
        }

        // --- 8. PHYSICS & INPUT ---
        this.physics.add.collider(player, desk);
        this.physics.add.overlap(player, mendeleev, () => handleTalk(this), null, this);
        cursors = this.input.keyboard.createCursorKeys();

        // DOOR TRIGGER
        this.doorTrigger = this.add.rectangle(790, 350, 40, 100, 0xffffff, 0);
        this.physics.add.existing(this.doorTrigger, true); 
        this.physics.add.overlap(player, this.doorTrigger, () => {
            if (canLeaveLab) {
                canLeaveLab = false; 
                this.cameras.main.fadeOut(1000, 0, 0, 0);
                this.cameras.main.once('camerafadeoutcomplete', () => {
                    this.scene.start('CurieLab'); 
                });
            }
        }, null, this);

        // --- 9. KEYBOARD LISTENERS ---
        this.input.keyboard.off('keydown-ONE');
        this.input.keyboard.on('keydown-ONE', () => {
            if (questStarted) {
                checkAnswer('Covalent', this); 
            } else if (isTalking) {
                dialogueText.setText("Mendeleev: 'Correct! NH3 shares electrons, making it Covalent.'");

                // Hide "Try Again" if it was there and show "Continue"
                continueBtn.setText("CONTINUE >")
                    .setVisible(true)
                    .off('pointerdown')
                    .on('pointerdown', () => handleQuestSpeech(this));
            }
        });

        this.input.keyboard.off('keydown-TWO');
        this.input.keyboard.on('keydown-TWO', () => {
            if (questStarted) {
                checkAnswer('Ionic', this); 
            } else if (isTalking) {
                // 1. Give the feedback
                dialogueText.setText("Mendeleev: 'Incorrect! NH3 is not Ionic. Remember, Hydrogen and Nitrogen are both Non-Metals!'");
                
                
                // 2. Change button to "TRY AGAIN"
                continueBtn.setText(" TRY AGAIN ")
                    .setVisible(true)
                    .off('pointerdown')
                    .on('pointerdown', () => {
                        // 3. Reset the conversation state
                        isTalking = false; 
                        continueBtn.setVisible(false);
                        mendeleevPortrait.setVisible(false);
                        dialogueBox.setVisible(false);
                        dialogueText.setText("");
                        // The player can now walk back into Mendeleev to try the trigger again
                    });
            }
        });
    } // End of Create

    update() {
        player.setVelocity(0);
        let moving = false;
        if (cursors.left.isDown) { player.setVelocityX(-160); player.setFlipX(true); moving = true; }
        else if (cursors.right.isDown) { player.setVelocityX(160); player.setFlipX(false); moving = true; }
        if (cursors.up.isDown) { player.setVelocityY(-160); moving = true; }
        else if (cursors.down.isDown) { player.setVelocityY(160); moving = true; }

        if (moving) player.play('player_walk', true);
        else player.play('player_idle', true);

        if (compoundSprite && compoundSprite.y > 600) {
            compoundSprite.destroy();
            spawnCompound(this);
        }
    }
}

class CurieLab extends Phaser.Scene {
    constructor() { 
        super('CurieLab'); 
    }

    preload() {
        // Load the unique Marie Curie image you provided
        this.load.image('marie_img', 'assets/marie_curie.png');
        this.load.image('cyanide_diagram', 'assets/cyanide_structure.png'); 
        
        // Note: 'marie_portrait' can use the same image key to save memory
    }

    create() {
        this.cameras.main.fadeIn(1000, 0, 0, 0);
        
        // Floor Setup with sharpening filter
        let floor = this.add.tileSprite(0, 0, 800, 600, 'lab_floor').setOrigin(0, 0).setScale(4);
        floor.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
        
        // UI Setup
        if (!objectiveText) {
            objectiveText = this.add.text(780, 20, '', { 
                fontSize: '20px', fill: '#ffff00', backgroundColor: '#000000', padding: { x: 10, y: 5 }, fontStyle: 'bold' 
            }).setOrigin(1, 0).setDepth(100);
        }
        if (!dialogueBox) {
            dialogueBox = this.add.rectangle(400, 530, 800, 150, 0x000000).setAlpha(0.8).setStrokeStyle(2, 0xffff00).setDepth(150).setVisible(false);
            dialogueText = this.add.text(20, 490, '', { 
                fontSize: '18px', fill: '#ffffff', wordWrap: { width: 700 }, fontStyle: 'bold' 
            }).setDepth(200).setVisible(false);
        }

        objectiveText.setText('Objective: Talk to Marie Curie').setVisible(true);

        // --- 5. CHARACTERS (MARIE CURIE) ---
        // Changed to staticImage to avoid animation errors
        // I moved her to (650, 90) so she is "down and right" like Mendeleev
        this.marie = this.physics.add.staticImage(650, 110, 'marie_img').setScale(4);
        this.marie.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);

        player = this.physics.add.sprite(50, 350, 'player_sheet', 0).setScale(4).setCollideWorldBounds(true);
        player.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);

        cursors = this.input.keyboard.createCursorKeys();
        isTalking = false;
        this.quizComplete = false;

        // Cyanide UI Setup
        this.cyanideUI = this.add.container(400, 250).setDepth(1000).setVisible(false);
        let bg = this.add.rectangle(0, 0, 320, 240, 0x000000, 0.9).setStrokeStyle(3, 0x00ff00);
        let img = this.add.image(0, -20, 'cyanide_diagram').setScale(0.148); 
        let hint = this.add.text(0, 80, "Triple Bond (≡)", { fontSize: '16px', fill: '#00ff00', fontStyle: 'bold' }).setOrigin(0.5);
        this.cyanideUI.add([bg, img, hint]);

        // Overlap Logic
        this.physics.add.overlap(player, this.marie, () => {
            if (!isTalking) {
                if (!this.quizComplete) {
                    this.startMarieDialogue(); 
                } else {
                    this.finalPermissionDialogue();
                }
            }
        }, null, this);
    }

    // ... keep your startMarieDialogue and update methods ...

    startMarieDialogue() {
        isTalking = true;
        dialogueBox.setVisible(true);
        dialogueText.setVisible(true);
        this.cyanideUI.setVisible(true).setScale(0);
        this.tweens.add({ targets: this.cyanideUI, scale: 1, duration: 500, ease: 'Back.easeOut' });

        // Answers are 22px to differentiate from the 18px question
        dialogueText.setText("Marie Curie: 'Hi there, you must be new here. My name is Marie Curie and im currently working on cyanide. Cyanide is a Carbon anion bonded to a Nitrogen atom. What is its overall charge?'\n\n" + 
                           "  [Press 1: Charge: -1] \n"+
                           "[Press 2: Charge: 0]");
        
        // Applying styles via basic manual positioning or formatting
        dialogueText.setText("Marie Curie: 'Cyanide is a Carbon anion bonded to a Nitrogen atom. What is its overall charge?'\n\n -1 Charge (Anion) \n 0 Charge (Neutral)");
        dialogueText.setFontSize(18); 

        this.input.keyboard.once('keydown-ONE', () => this.handleCorrectCharge());
        this.input.keyboard.once('keydown-TWO', () => this.handleWrongAnswer("The extra electron makes the charge -1."));
    }

    handleCorrectCharge() {
        // Clear text to show the new question clearly
        dialogueText.setText("Marie Curie: 'Correct! Now, look at the bond lines. How many pairs of electrons are shared between the atoms?'\n\n" + 
                           "[Press 3 for 3 Pairs (Triple Bond)] \n" +
                           "[Press 4 for 1 Pair (Single Bond)]");

        // Remove any existing one-time listeners to prevent "double firing"
        this.input.keyboard.off('keydown-THREE');
        this.input.keyboard.off('keydown-FOUR');

        this.input.keyboard.once('keydown-THREE', () => {
            this.handleCorrectBonds();
        });

        this.input.keyboard.once('keydown-FOUR', () => {
            this.handleWrongAnswer("Each line represents 2 shared electrons. Since there are three lines, that's three pairs!");
        });
    }

    handleCorrectBonds() {
        dialogueText.setText("Marie Curie: 'Excellent. Based on this sharing of electrons, what type of bond is this?'\n\n" +
                           "[Press 5 for Covalent Bond] \n" +
                           "[Press 6 for Ionic Bond]");

        this.input.keyboard.off('keydown-FIVE');
        this.input.keyboard.off('keydown-SIX');

        this.input.keyboard.once('keydown-FIVE', () => {
            this.finishLab();
        });

        this.input.keyboard.once('keydown-SIX', () => {
            this.handleWrongAnswer("Remember: Transferring electrons is Ionic. Sharing electrons is Covalent!");
        });
    }

    handleWrongAnswer(hint) {
        // Shake the UI to show it's wrong
        this.tweens.add({
            targets: this.cyanideUI, 
            x: 410, 
            duration: 50, 
            yoyo: true, 
            repeat: 5,
            onComplete: () => {
                dialogueText.setText("Marie Curie: '" + hint + " Try again.'");
                
                // Wait 2.5 seconds then let them try the current question again
                this.time.delayedCall(2500, () => { 
                    this.startMarieDialogue(); 
                });
            }
        });
    }

    finishLab() {
        this.quizComplete = true;
        this.cyanideUI.setVisible(false); 
        dialogueText.setText("Marie Curie: 'Splendid! You have analyzed the charge, the electron count, and the bond type. You are ready for more advanced studies.'");
        objectiveText.setText("Objective: Talk to Marie for permission to pass.");

        if (!continueBtn || !continueBtn.scene) {
            continueBtn = this.add.text(750, 590, ' CONTINUE > ', { 
                fontSize: '16px', fill: '#00ff00', backgroundColor: '#222222', padding: {x:10, y:5}, fontStyle: 'bold'
            }).setOrigin(1, 1).setInteractive({ useHandCursor: true }).setDepth(201);
        }

        continueBtn.setVisible(true).off('pointerdown').on('pointerdown', () => { this.exitDialogue(); });
    }

    exitDialogue() {
        isTalking = false;
        if (dialogueBox) dialogueBox.setVisible(false);
        if (dialogueText) dialogueText.setVisible(false);
        if (continueBtn) continueBtn.setVisible(false);
    }

    finalPermissionDialogue() {
        isTalking = true;
        dialogueBox.setVisible(true);
        dialogueText.setVisible(true);
        
        // FONT SIZE REDUCED TO 15px to fit the large block of text on screen
        dialogueText.setFontSize(16); 
        dialogueText.setText("Marie Curie: 'If you want to see John Dalton, be careful, he is conducting serious research on Ammonia (NH3) use in UAE agriculture. It's vital for our local food security! But I trust you and I don't think he'll mind a visit from a bright student like you.");

        if (continueBtn) {
            continueBtn.setText(" VISIT DALTON ")
                .setVisible(true)
                .off('pointerdown')
                .on('pointerdown', () => {
                    objectiveText = null; dialogueBox = null; dialogueText = null; continueBtn = null;
                    this.cameras.main.fadeOut(1000, 0, 0, 0);
                    this.cameras.main.once('camerafadeoutcomplete', () => {
                        this.scene.start('DaltonLab');
                    });
                });
        }
    }
    update() {
    // If the dialogue is open, stop movement
    if (isTalking) {
        player.setVelocity(0);
        return; 
    }

    player.setVelocity(0); // Reset velocity every frame

    if (cursors.left.isDown) { 
        player.setVelocityX(-160); 
        player.setFlipX(true); 
        player.play('player_walk', true);
    } else if (cursors.right.isDown) { 
        player.setVelocityX(160); 
        player.setFlipX(false); 
        player.play('player_walk', true);
    }

    if (cursors.up.isDown) { 
        player.setVelocityY(-160); 
        player.play('player_walk', true);
    } else if (cursors.down.isDown) { 
        player.setVelocityY(160); 
        player.play('player_walk', true);
    }

    // If no keys are down, idle
    if (player.body.velocity.x === 0 && player.body.velocity.y === 0) {
        player.play('player_idle', true);
    }
}
}

class DaltonLab extends Phaser.Scene {
    constructor() {
        super('DaltonLab');
        this.taskStep = 0; 
        this.hCollected = 0;
        this.nCollected = 0; 
        this.isTalking = false;
        this.canTalk = true; 
    }

    preload() {
    // Load John Dalton's unique portrait
    this.load.image('dalton_img', 'assets/dalton.png');
    this.load.image('lab_floor', 'assets/lab_floor.png');
    this.load.image('ammonia_structure', 'assets/ammonia_structure.png');
    // Ensure player_sheet is loaded if not globally available
    this.load.spritesheet('player_sheet', 'assets/player.png', { frameWidth: 32, frameHeight: 32 });
}

    create() {
        this.add.tileSprite(0, 0, 800, 600, 'lab_floor').setOrigin(0, 0).setScale(4).setTint(0x99ff99);
        
        objectiveText = this.add.text(780, 20, 'Objective: Talk to Dalton', { 
            fontSize: '20px', fill: '#ffff00', backgroundColor: '#000000', padding: { x: 10, y: 5 }, fontStyle: 'bold' 
        }).setOrigin(1, 0).setDepth(100);

        this.dialogueBox = this.add.rectangle(400, 530, 800, 150, 0x000000).setAlpha(0.8).setStrokeStyle(2, 0xffff00).setDepth(150).setVisible(false);
        this.dialogueText = this.add.text(40, 480, '', { 
            fontSize: '18px', fill: '#ffff00', wordWrap: { width: 720 }, fontStyle: 'bold' 
        }).setDepth(200).setVisible(false);

        this.structureImage = this.add.image(350, 200, 'ammonia_structure').setScale(0.35).setDepth(300).setVisible(false);

        this.dalton = this.physics.add.staticImage(400, 300, 'dalton_img').setScale(4);
    
    // Keeps him crisp and pixel-perfect
    this.dalton.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
        player = this.physics.add.sprite(100, 100, 'player_sheet', 0).setScale(4).setCollideWorldBounds(true);
    player.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
        
        cursors = this.input.keyboard.createCursorKeys();
        this.atoms = this.physics.add.group();
        this.waterParticles = this.physics.add.group();

        this.physics.add.overlap(player, this.dalton, () => {
            if (!this.isTalking && this.canTalk) this.handleInteraction();
        });

        this.physics.add.overlap(player, this.atoms, (p, atom) => {
            if (atom.getData('type') === 'N') {
                atom.destroy();
                objectiveText.setText("Objective: Collect 3 Hydrogens");
                this.spawnHydrogens();
            } else {
                atom.destroy();
                this.hCollected++;
                objectiveText.setText(`Bonds Formed: ${this.hCollected}/3`);
                if (this.hCollected === 3) { 
                    this.taskStep = 1; 
                    this.canTalk = true; 
                    objectiveText.setText("Objective: Return to Dalton"); 
                }
            }
        });

        this.physics.add.overlap(player, this.waterParticles, (p, w) => {
            w.destroy();
            this.taskStep = 2;
            this.canTalk = true; 
            objectiveText.setText("Objective: Return to Dalton");
        });
    }

    handleInteraction() {
        this.isTalking = true;
        this.canTalk = false; 
        this.dialogueBox.setVisible(true);
        this.dialogueText.setVisible(true);

        if (this.taskStep === 0) {
            this.dialogueText.setText("Dalton: 'We need to build Ammonia (NH3). Find 1 Nitrogen atom and 3 Hydrogen atoms in the lab!'");
            this.createNextButton(() => {
                this.spawnNitrogen();
                objectiveText.setText("Objective: Collect 1 Nitrogen Atom");
            });
        } 
        else if (this.taskStep === 1) {
            this.structureImage.setVisible(true); 
            this.dialogueText.setText("Dalton: 'NH3 forms a Trigonal Pyramidal shape via covalent bonds. Now, Ammonia itself cant work alone as a fertilizer. Dissolve it in water for better benefits!'");
            this.createNextButton(() => { 
                this.structureImage.setVisible(false); 
                this.spawnWater(); 
                objectiveText.setText("Objective: Dissolve NH3 in Water");
            });
        }
        else if (this.taskStep === 2) {
            this.askBondingQuestion();
        }
    }

    askBondingQuestion() {
        objectiveText.setText("Objective: Solve the Bonding Challenge");
        this.dialogueText.setText("Dalton: 'Before you go I have a question for you! Which bond type is better for the UAE fertilizer industry?\nPress 1 for IONIC or 2 for COVALENT'");
        
        this.input.keyboard.once('keydown-ONE', () => {
            this.dialogueText.setText("Dalton: 'You really think so? Ionic bonds would make it a solid, and would completly change its properties. It wouldn't work for desert fertigation! Try again.'");
            this.createNextButton(() => {
                this.canTalk = true; // Fix: Re-enable interaction so you can try again
                objectiveText.setText("Objective: Talk to Dalton (Retry)");
            });
        });

        this.input.keyboard.once('keydown-TWO', () => {
            this.dialogueText.setText("Dalton: 'Yes, thats what everyone agrees on! Covalent bonds keep Ammonia as a soluble gas, and give it the right properties for UAE food security.'");
            this.createNextButton(() => {
                objectiveText.setText("Objective: Go to an empty Lab");
                this.goToPersonalLab();
            });
        });
    }

    createNextButton(callback) {
        let btn = this.add.text(780, 580, ' CONTINUE ', { 
            fontSize: '20px', fill: '#00ff00', backgroundColor: '#222222', padding: { x: 10, y: 5 }, fontStyle: 'bold'
        }).setOrigin(1, 1).setInteractive({ useHandCursor: true }).setDepth(201);
        
        btn.on('pointerdown', () => {
            this.dialogueBox.setVisible(false);
            this.dialogueText.setVisible(false);
            btn.destroy(); 
            this.isTalking = false; 
            callback(); 
        });
    }

    goToPersonalLab() {
        this.isTalking = true;
        this.dialogueBox.setVisible(true);
        this.dialogueText.setVisible(true);
        this.dialogueText.setText("Dalton: 'Great job. Now, head to an empty Lab and make sure to summarize your findings there. Goodbye!'");
        
        let finalBtn = this.add.text(780, 580, ' GO TO LAB ', { 
            fontSize: '20px', fill: '#00ff00', backgroundColor: '#222222', padding: { x: 10, y: 5 }, fontStyle: 'bold'
        }).setOrigin(1, 1).setInteractive({ useHandCursor: true }).setDepth(201);

        finalBtn.on('pointerdown', () => {
            this.scene.start('PersonalLab');
        });
    }

    spawnNitrogen() {
        let n = this.atoms.create(Phaser.Math.Between(100, 700), Phaser.Math.Between(100, 400), 'player_sheet', 5);
        n.setScale(2).setTint(0xff0000).setData('type', 'N');
    }

    spawnHydrogens() {
        for (let i = 0; i < 3; i++) {
            let h = this.atoms.create(Phaser.Math.Between(100, 700), Phaser.Math.Between(100, 400), 'player_sheet', 5);
            h.setScale(2).setTint(0x00ffff).setData('type', 'H').setVelocity(100).setBounce(1).setCollideWorldBounds(true);
        }
    }

    spawnWater() {
        this.waterParticles.create(600, 200, 'player_sheet', 5).setScale(3).setTint(0x0000ff);
    }

    update() {
        if (this.isTalking) { player.setVelocity(0); return; }
        player.setVelocity(0);
        if (cursors.left.isDown) { player.setVelocityX(-200); player.setFlipX(true); player.play('player_walk', true); }
        else if (cursors.right.isDown) { player.setVelocityX(200); player.setFlipX(false); player.play('player_walk', true); }
        else if (cursors.up.isDown) { player.setVelocityY(-200); player.play('player_walk', true); }
        else if (cursors.down.isDown) { player.setVelocityY(200); player.play('player_walk', true); }
        else { player.play('player_idle', true); }
    }
}

class PersonalLab extends Phaser.Scene {
    constructor() {
        super('PersonalLab');
        this.currentPage = 1;
        this.hasReachedEnd = false;
        this.isInteracting = false;
        this.hasMoved = false; // Track if player moved to trigger fade
    }

    preload() {
        this.load.image('lab_floor', 'assets/lab_floor.png');
    }

    create() {
        this.cameras.main.fadeIn(1000, 0, 0, 0);
        this.add.tileSprite(0, 0, 800, 600, 'lab_floor').setOrigin(0, 0).setScale(4).setTint(0xf5f5dc);

        // 1. The Terminal (Interaction Point)
        this.terminal = this.physics.add.staticSprite(720, 80, 'player_sheet', 8).setScale(3).setTint(0x00ffff);
        this.add.text(720, 130, "Research Logs", { fontSize: '16px', fill: '#00ffff', fontStyle: 'bold' }).setOrigin(0.5);

        // 2. Player Setup
        player = this.physics.add.sprite(100, 500, 'player_sheet', 0).setScale(4).setCollideWorldBounds(true);
        cursors = this.input.keyboard.createCursorKeys();

        // 3. Instruction Text (Initial state)
        this.instructionText = this.add.text(400, 300, "Walk to the Top-Right corner of the lab to access Research Logs", {
            fontSize: '20px', fill: '#ffff00', backgroundColor: '#000000', padding: 10, fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(100);

        // 4. Initialize Container and UI Elements
        this.boardContainer = this.add.container(0, 0).setVisible(false).setDepth(500);
        this.boardGraphics = this.add.graphics();
        this.contentTitle = this.add.text(40, 110, "", { fontSize: '24px', fill: '#ffff00', fontStyle: 'bold' });
        this.contentText = this.add.text(50, 170, "", { fontSize: '18px', fill: '#ffffff', fontStyle: 'bold', wordWrap: { width: 700 }, lineSpacing: 8 });
        this.pageIndicator = this.add.text(400, 545, "", { fontSize: '16px', fill: '#ffffff' }).setOrigin(0.5);

        // IMPORTANT: Navigation buttons are created then added to container
        this.createNavButtons();
        
        // Adding everything to the container so they share visibility
        this.boardContainer.add([
            this.boardGraphics, 
            this.contentTitle, 
            this.contentText, 
            this.pageIndicator, 
            this.prevBtn, 
            this.nextBtn,
            this.exitBtn
        ]);

        // 5. Reflection Dialogue Box
        this.dialogueBox = this.add.rectangle(400, 300, 600, 150, 0x000000).setAlpha(0.95).setStrokeStyle(3, 0x00ffff).setDepth(600).setVisible(false);
        this.dialogueText = this.add.text(400, 300, "", { 
            fontSize: '18px', fill: '#ffffff', wordWrap: { width: 550 }, align: 'center', fontStyle: 'bold' 
        }).setOrigin(0.5).setDepth(601).setVisible(false);

        // 6. Interaction Trigger
        this.physics.add.overlap(player, this.terminal, () => {
            if (!this.isInteracting) {
                this.isInteracting = true;
                this.boardContainer.setVisible(true);
                this.updatePage();
            }
        });
    }

    updatePage() {
        this.boardGraphics.clear();
        this.boardGraphics.fillStyle(0x000000, 0.85);
        this.boardGraphics.fillRect(20, 95, 760, 480);
        this.boardGraphics.lineStyle(4, 0xffff00, 1);
        this.boardGraphics.strokeRect(20, 95, 760, 480);

        let labData = {
            1: { title: "LOG 01: MENDELEEV'S IONIC VS COVALENT COMPARISON", info: "COMPARISON OF BOND TYPES:\n\nPROPERTY       | IONIC             | COVALENT\n------------------------------------------\nFormation      | Transfer e-       | Sharing e-\nState          | Crystalline Solid | Gas/Liquid/Solid\nMelting Pt.    | High              | Low\nConductivity   | High (in water)   | Poor\nUAE Use        | Soil Salinity     | Desalination Poly" },
            2: { title: "LOG 02: CURIE'S CYANIDE STRUCTURE", info: "SUBJECT: CYANIDE ATOM STRUCTURE (CN-)\n\n• Composition: 1 Carbon atom and 1 Nitrogen atom.\n• Bonding: Contains a Triple Covalent Bond.\n• Electron Sharing: 3 pairs of electrons shared.\n• Hazards: Interferes with cellular respiration.\n• Safety: High-level ventilation required." },
            3: { title: "LOG 03: DALTON'S AMMONIA STUDY", info: "SUBJECT: AMMONIA (NH3) & FOOD SECURITY\n\n• Synthesis: 1 Nitrogen + 3 Hydrogens.\n• Geometry: Trigonal Pyramidal (Polar).\n• Bond Type: Single Covalent Bonds.\n• UAE Impact: Soluble gas essential for liquid \n  fertigation in UAE hydroponic farms." }
        };

        let current = labData[this.currentPage];
        this.contentTitle.setText(current.title);
        this.contentText.setText(current.info);
        this.pageIndicator.setText(`PAGE ${this.currentPage} / 3`);

        // Visibility now managed inside the container
        this.prevBtn.setVisible(this.currentPage > 1);
        this.nextBtn.setVisible(this.currentPage < 3);
        this.exitBtn.setVisible(this.currentPage === 3);
    }

    createNavButtons() {
        let btnStyle = { fontSize: '18px', fill: '#00ff00', backgroundColor: '#222', padding: { x: 10, y: 5 }, fontStyle: 'bold' };

        // Coordinates are now RELATIVE to the container (0,0)
        this.prevBtn = this.add.text(40, 530, "< PREV", btnStyle).setInteractive({ useHandCursor: true });
        this.prevBtn.on('pointerdown', () => { this.currentPage--; this.updatePage(); });

        this.nextBtn = this.add.text(760, 530, "NEXT >", btnStyle).setOrigin(1, 0).setInteractive({ useHandCursor: true });
        this.nextBtn.on('pointerdown', () => { this.currentPage++; this.updatePage(); });

        this.exitBtn = this.add.text(400, 510, " [ CLOSE RESEARCH LOGS ] ", { 
            fontSize: '22px', fill: '#ffffff', backgroundColor: '#aa0000', padding: 12, fontStyle: 'bold' 
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        this.exitBtn.on('pointerdown', () => {
            this.boardContainer.setVisible(false);
            player.y += 60; // Move player away from trigger
            this.showFinalReflection();
        });
    }

    showFinalReflection() {
        this.dialogueBox.setVisible(true);
        this.dialogueText.setVisible(true);
        
        this.dialogueText.setText(
            "This simulation was definitely the better way to learn! " +
            "Instead of just reading about covalent bonds, I learned how they differ from ionic bonds. and I saw how triple bonds make cyanide stable yet toxic, and I even got to build ammonia myself! " +
            "I feel like I really understand how these chemical properties affect real-world applications in the UAE, like fertilizers and desalination. " +
            "I can't wait to see what other interactive lessons I get to experience in the future!"
        );

        this.input.once('pointerdown', () => {
            this.dialogueText.setText("Made by Aicha Hammadi with the help of Gemini.");
            this.input.once('pointerdown', () => {
                this.dialogueBox.setVisible(false);
                this.dialogueText.setVisible(false);
                this.instructionText.setText("Simulation Complete. Thank you for playing!").setAlpha(1).setVisible(true);
                this.time.delayedCall(2000, () => { this.triggerGameOver(); });
            });
        });
    }

    triggerGameOver() {
        let overlay = this.add.rectangle(400, 300, 800, 600, 0x000000).setOrigin(0.5).setAlpha(0).setDepth(3000);
        this.tweens.add({
            targets: overlay,
            alpha: 1,
            duration: 1500,
            onComplete: () => {
                let restartBtn = this.add.text(400, 300, " PLAY AGAIN ", { fontSize: '32px', fill: '#00ff00', backgroundColor: '#222', padding: 15, fontStyle: 'bold' }).setOrigin(0.5).setDepth(3001).setInteractive({ useHandCursor: true });
                restartBtn.on('pointerdown', () => { this.scene.stop('PersonalLab'); this.scene.start('TitleScene'); });
            }
        });
    }

    update() {
        if (this.isInteracting) { player.setVelocity(0); player.play('player_idle', true); return; }
        
        player.setVelocity(0);
        let isMoving = false;

        if (cursors.left.isDown) { player.setVelocityX(-200); player.setFlipX(true); isMoving = true; }
        else if (cursors.right.isDown) { player.setVelocityX(200); player.setFlipX(false); isMoving = true; }
        else if (cursors.up.isDown) { player.setVelocityY(-200); isMoving = true; }
        else if (cursors.down.isDown) { player.setVelocityY(200); isMoving = true; }

        if (isMoving) {
            player.play('player_walk', true);
            // FADE OUT INSTRUCTIONS ON FIRST MOVEMENT
            if (!this.hasMoved) {
                this.hasMoved = true;
                this.tweens.add({
                    targets: this.instructionText,
                    alpha: 0,
                    duration: 1000,
                    onComplete: () => this.instructionText.setVisible(false)
                });
            }
        } else {
            player.play('player_idle', true);
        }
    }
}


// --- HELPER FUNCTIONS (Outside Classes) ---
function handleTalk(scene) {
    if (isTalking) return; 
    isTalking = true;
    mendeleevPortrait.setVisible(true).setFlipX(true);
    dialogueBox.setVisible(true);
    dialogueText.setText("Mendeleev: 'Welcome to the UAE Sustainability Lab! Quick, tell me, is Ammonia (NH3) Ionic or Covalent?'\n(1: Covalent, 2: Ionic)");
}

function handleQuestSpeech(scene) {
    dialogueText.setText("Mendeleev: 'Since you answered me correctly, I need your help. Sort 6 compounds correctly and I'll let you pass to the lab beside mine. (You may want a periodic table for this task!)'");
    continueBtn.setText("ACCEPT QUEST").off('pointerdown').on('pointerdown', () => startSortingGame(scene));
}

function startSortingGame(scene) {
    questStarted = true;
    compoundPool = [...compounds]; 
    Phaser.Utils.Array.Shuffle(compoundPool);
    
    dialogueBox.setVisible(false);
    mendeleevPortrait.setVisible(false);
    continueBtn.setVisible(false);
    dialogueText.setText(""); 
    
    // 1. Update the text
    objectiveText.setText("Objective: Sort the Compounds");
    
    // 2. Move it down by 25 pixels (Original 20 + 25 = 45)
    objectiveText.setY(55); 

    toggleHelpUI(true);
    spawnCompound(scene); 
}

function spawnCompound(scene) {
    if (compoundsSorted >= 6 || compoundPool.length === 0) {
        finishQuest();
        return;
    }
    currentCompound = compoundPool.pop(); 
    
    // Create the text
    compoundSprite = scene.add.text(400, 50, currentCompound.name, { 
        fontSize: '42px', 
        fill: '#ffffff', 
        backgroundColor: '#ff0000', 
        padding: {x:10, y:10}, 
        fontStyle: 'bold' 
    }).setOrigin(0.5);

    // ADD THIS LINE: This keeps it on top of all furniture
    compoundSprite.setDepth(1000);

    scene.physics.add.existing(compoundSprite);
    compoundSprite.body.setVelocityY(150); 
}

function finishQuest() {
    questStarted = false;
    toggleHelpUI(false);
    
    // 1. Update the dialogue box text
    dialogueBox.setVisible(true);
    dialogueText.setText("Mendeleev: 'Excellent! You've mastered these compounds. Now you can head to the next lab.'");
    
    // 2. // 2. Setup the "GO VISIT MARIE CURIE" button
    continueBtn.setText(" GO VISIT MARIE CURIE ")
        .setPosition(760, 575) // Moved 10 right (750+10) and 5 down (570+5)
        .setStyle({ 
            fontSize: '17px', 
            fill: '#00ff00', 
            backgroundColor: '#222222',
            fontStyle: 'bold' 
        })
        .setPadding({ x: 20, y: 10 })
        .setOrigin(1, 1) // Keeps the alignment anchored to the bottom-right
        .setVisible(true)
        .off('pointerdown') 
        .on('pointerdown', () => {
            // ... (keep the rest of the transition logic the same)
        
            // Hide everything immediately
            dialogueBox.setVisible(false);
            dialogueText.setText("");
            continueBtn.setVisible(false);
            mendeleevPortrait.setVisible(false);
            
        objectiveText = null; 
        dialogueBox = null;
        dialogueText = null;

            // Transition to the next room
            canLeaveLab = true; 
            const currentScene = game.scene.getScene('MainLab');
            currentScene.cameras.main.fadeOut(1000, 0, 0, 0);
            currentScene.cameras.main.once('camerafadeoutcomplete', () => {
                currentScene.scene.start('CurieLab');
            });
        });

    objectiveText.setText("Objective: Go to the right door");
}

function checkAnswer(selectedType, scene) {
    if (!compoundSprite) return;
    if (selectedType === currentCompound.type) {
        compoundsSorted++;
        compoundSprite.destroy();
        scene.time.delayedCall(500, () => spawnCompound(scene));
    } else {
        scene.cameras.main.shake(200, 0.01);
    }
}

function toggleHelpUI(isVisible) {
    helpTextTop.setVisible(isVisible);
    helpTextBottom.setVisible(isVisible);
}

// --- SETTINGS & GAME START ---
const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    pixelArt: true,
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 0 } }
    },
    // CRITICAL: TitleScene must be first in this list!
    scene: [TitleScene, MainLab, CurieLab, DaltonLab, PersonalLab] 
};

const game = new Phaser.Game(config);