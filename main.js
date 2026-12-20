import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.178.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.178.0/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.178.0/examples/jsm/loaders/GLTFLoader.js";
import * as BufferGeometryUtils from "https://cdn.jsdelivr.net/npm/three@0.178.0/examples/jsm/utils/BufferGeometryUtils.js";

console.log("Botopsy Starting...");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111111);

const grid = new THREE.GridHelper(20, 20);
scene.add(grid);

const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(5, 10, 5);
light.castShadow = true;
scene.add(light);

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.z = 5;
camera.position.y = 5;

const renderer = new THREE.WebGLRenderer();

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

document.body.appendChild(renderer.domElement);

const startButton = document.createElement("button");

startButton.id = "startButton";
startButton.textContent = "START";
document.body.appendChild(startButton);

const timerDisplay = document.createElement("div");
timerDisplay.id = "timer";
timerDisplay.textContent = "00:00:00";
document.body.appendChild(timerDisplay);

const stopButton = document.createElement("button");
stopButton.id = "stopButton";
stopButton.textContent = "STOP";
stopButton.style.display = "none";
document.body.appendChild(stopButton);

const quitDialog = document.createElement("div");
quitDialog.id = "quitDialog";
quitDialog.style.display = "none";

const closeQuitButton = document.createElement("button");
closeQuitButton.id = "closeQuitButton";
closeQuitButton.className = "menuCloseButton";
closeQuitButton.textContent = "X";
closeQuitButton.setAttribute("aria-label", "Close quit confirmation");

const quitMessage = document.createElement("div");
quitMessage.id = "quitMessage";
quitMessage.textContent = "End this case and reveal the root fault(s)?";

const quitActions = document.createElement("div");
quitActions.id = "quitActions";

const confirmQuitButton = document.createElement("button");
confirmQuitButton.id = "confirmQuitButton";
confirmQuitButton.textContent = "YES";

const cancelQuitButton = document.createElement("button");
cancelQuitButton.id = "cancelQuitButton";
cancelQuitButton.textContent = "NO";

quitActions.appendChild(confirmQuitButton);
quitActions.appendChild(cancelQuitButton);
quitDialog.appendChild(closeQuitButton);
quitDialog.appendChild(quitMessage);
quitDialog.appendChild(quitActions);
document.body.appendChild(quitDialog);

const issueScreen = document.createElement("div");

issueScreen.id = "issueScreen";

document.body.appendChild(issueScreen);

const closeIssueButton = document.createElement("button");
closeIssueButton.id = "closeIssueButton";
closeIssueButton.className = "menuCloseButton";
closeIssueButton.textContent = "X";
closeIssueButton.setAttribute("aria-label", "Close diagnostic case");

const issueTitle = document.createElement("div");
issueTitle.id = "issueTitle";
issueTitle.textContent = "DIAGNOSTIC CASE";

const issueText = document.createElement("div");
issueText.id = "issueText";
issueText.textContent = "ISSUE: Drive Motor 2 is not responding.";

const beginButton = document.createElement("button");
beginButton.id = "beginButton";
beginButton.textContent = "BEGIN";

issueScreen.appendChild(issueTitle);
issueScreen.appendChild(issueText);
issueScreen.appendChild(beginButton);
issueScreen.appendChild(closeIssueButton);

const investigatedComponents = new Set();
const investigatedStats = new Set();

startButton.addEventListener("click", () => {
    generateRandomCase();
    startButton.style.display = "none";
    issueScreen.style.display = "flex";
});

closeIssueButton.addEventListener("click", () => {
    issueScreen.style.display = "none";
    resetMatch();
    startButton.style.display = "block";
});

let gameStartTime = 0;
let timerRunning = false;

beginButton.addEventListener("click", () => {
    issueScreen.style.display = "none";
    gameStartTime = performance.now();
    timerRunning = true;
    stopButton.style.display = "block";
    diagnoseButton.style.display = "block";
    updateTimer();
});

stopButton.addEventListener("click", () => {
    quitDialog.style.display = "flex";
});

cancelQuitButton.addEventListener("click", () => {
    quitDialog.style.display = "none";
});

closeQuitButton.addEventListener("click", () => {
    quitDialog.style.display = "none";
});

confirmQuitButton.addEventListener("click", () => {
    timerRunning = false;
    const elapsed = performance.now() - gameStartTime;
    const minutes = Math.floor(elapsed / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    const milliseconds = Math.floor(elapsed % 1000 / 10);
    const formatted =
        String(minutes).padStart(2,"0") + ":" +
        String(seconds).padStart(2,"0") + ":" +
        String(milliseconds).padStart(2,"0");

    timerDisplay.textContent = formatted;
    document.getElementById("successTitle").textContent = "CASE ENDED - ROOT CAUSES";
    document.getElementById("successTime").textContent = `FINAL TIME: ${formatted}`;
    document.getElementById("successRootCauses").innerHTML =
        activeFaults.map(faultAnswerLabel).join("<br>");
    stopButton.style.display = "none";
    quitDialog.style.display = "none";
    issueScreen.style.display = "none";
    diagnosticWindow.style.display = "none";
    diagnosisPanel.style.display = "none";
    diagnoseButton.style.display = "none";
    successScreen.style.display = "flex";
});

function updateTimer() {
    if (!timerRunning) return;
    const elapsed = performance.now() - gameStartTime;
    const minutes = Math.floor(elapsed / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    const milliseconds = Math.floor(elapsed % 1000/10);

    timerDisplay.textContent = 
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0") + ":" +
        String(milliseconds).padStart(2, "0");

    requestAnimationFrame(updateTimer);
}

const robotState = {

    drive_motor_1: {
        status: "ON",
        rpm: "NORMAL",
        temperature: "NORMAL",
        current: "NORMAL",
        connection: "CONNECTED",
        encoder: "NORMAL"
    },
    drive_motor_2: {
        status: "ON",
        rpm: "NORMAL",
        temperature: "NORMAL",
        current: "NORMAL",
        connection: "CONNECTED",
        encoder: "NORMAL"
    },
    drive_motor_3: {
        status: "ON",
        rpm: "NORMAL",
        temperature: "NORMAL",
        current: "NORMAL",
        connection: "CONNECTED",
        encoder: "NORMAL"
    },
    drive_motor_4: {
        status: "ON",
        rpm: "NORMAL",
        temperature: "NORMAL",
        current: "NORMAL",
        connection: "CONNECTED",
        encoder: "NORMAL"
    },
    shooter_motor_1: {
        status: "ON",
        rpm: "NORMAL",
        temperature: "NORMAL",
        current: "NORMAL",
        connection: "CONNECTED",
        encoder: "NORMAL"
    },
    shooter_motor_2: {
        status: "ON",
        rpm: "NORMAL",
        temperature: "NORMAL",
        current: "NORMAL",
        connection: "CONNECTED",
        encoder: "NORMAL"
    },
    drive_spark_1: {
        status: "ON",
        temperature: "NORMAL",
        current: "NORMAL",
        connection: "CONNECTED"
    },
    drive_spark_2: {
        status: "ON",
        temperature: "NORMAL",
        current: "NORMAL",
        connection: "CONNECTED"
    },
    drive_spark_3: {
        status: "ON",
        temperature: "NORMAL",
        current: "NORMAL",
        connection: "CONNECTED"
    },
    drive_spark_4: {
        status: "ON",
        temperature: "NORMAL",
        current: "NORMAL",
        connection: "CONNECTED"
    },
    shooter_spark_1: {
        status: "ON",
        temperature: "NORMAL",
        current: "NORMAL",
        connection: "CONNECTED"
    },
    shooter_spark_2: {
        status: "ON",
        temperature: "NORMAL",
        current: "NORMAL",
        connection: "CONNECTED"
    },
    battery: {
        status: "ON",
        voltage: "NORMAL",
        temperature: "NORMAL",
        connection: "CONNECTED"
    },
    breaker: {
        status: "ON",
        connection: "CONNECTED"
    },
    pdp: {
        status: "ON",
        connection: "CONNECTED",
        temperature: "NORMAL"
    },
    roborio: {
        status: "ON",
        connection: "CONNECTED"
    },
    radio: {
        status: "ON",
        connection: "CONNECTED"
    }

};
console.log("Robot State Engine Loaded");
console.log(robotState);

let activeFaults = [];

function resetRobotState() {
    const baseline = {
        drive_motor_1: {status:"ON",rpm:"NORMAL",temperature:"NORMAL",current:"NORMAL",connection:"CONNECTED",encoder:"NORMAL"},
        drive_motor_2: {status:"ON",rpm:"NORMAL",temperature:"NORMAL",current:"NORMAL",connection:"CONNECTED",encoder:"NORMAL"},
        drive_motor_3: {status:"ON",rpm:"NORMAL",temperature:"NORMAL",current:"NORMAL",connection:"CONNECTED",encoder:"NORMAL"},
        drive_motor_4: {status:"ON",rpm:"NORMAL",temperature:"NORMAL",current:"NORMAL",connection:"CONNECTED",encoder:"NORMAL"},
        shooter_motor_1: {status:"ON",rpm:"NORMAL",temperature:"NORMAL",current:"NORMAL",connection:"CONNECTED",encoder:"NORMAL"},
        shooter_motor_2: {status:"ON",rpm:"NORMAL",temperature:"NORMAL",current:"NORMAL",connection:"CONNECTED",encoder:"NORMAL"},
        drive_spark_1: {status:"ON",temperature:"NORMAL",current:"NORMAL",connection:"CONNECTED"},
        drive_spark_2: {status:"ON",temperature:"NORMAL",current:"NORMAL",connection:"CONNECTED"},
        drive_spark_3: {status:"ON",temperature:"NORMAL",current:"NORMAL",connection:"CONNECTED"},
        drive_spark_4: {status:"ON",temperature:"NORMAL",current:"NORMAL",connection:"CONNECTED"},
        shooter_spark_1: {status:"ON",temperature:"NORMAL",current:"NORMAL",connection:"CONNECTED"},
        shooter_spark_2: {status:"ON",temperature:"NORMAL",current:"NORMAL",connection:"CONNECTED"},
        battery: {status:"ON",voltage:"NORMAL",temperature:"NORMAL",connection:"CONNECTED"},
        breaker: {status:"ON",connection:"CONNECTED"},
        pdp: {status:"ON",connection:"CONNECTED",temperature:"NORMAL"},
        roborio: {status:"ON",connection:"CONNECTED"},
        radio: {status:"ON",connection:"CONNECTED"}
    };
    for (const componentId in robotState) {
        Object.assign(robotState[componentId], baseline[componentId]);
        for (const stat in robotState[componentId]) {
            if (!(stat in baseline[componentId])) delete robotState[componentId][stat];
        }
    }
}

const faultBehaviors = {
    OVERHEATED: {name:"Motor overheating",root:{temperature:"HIGH"},propagation:"NONE"},
    POWER_DISCONNECTED: {name:"Power disconnected",root:{status:"OFF",connection:"DISCONNECTED",rpm:"NONE",current:"NONE"},propagation:"POWER",propagatedEffect:{status:"OFF",connection:"DISCONNECTED",rpm:"NONE",current:"NONE"}},
    BATTERY_VOLTAGE_LOW: {name:"Battery voltage low",root:{voltage:"LOW"},propagation:"NONE"},
    BATTERY_DISCONNECTED: {name:"Battery disconnected",root:{connection:"DISCONNECTED",status:"OFF"},propagation:"POWER",propagatedEffect:{status:"OFF",connection:"DISCONNECTED",rpm:"NONE",current:"NONE"}},
    BREAKER_TRIPPED: {name:"Main breaker tripped",root:{status:"OFF",connection:"DISCONNECTED"},propagation:"POWER",propagatedEffect:{status:"OFF",connection:"DISCONNECTED",rpm:"NONE",current:"NONE"}},
    PDP_POWER_FAILURE: {name:"PDP power failure",root:{status:"OFF",connection:"DISCONNECTED"},propagation:"POWER",propagatedEffect:{status:"OFF",connection:"DISCONNECTED",rpm:"NONE",current:"NONE"}},
    SPARK_POWER_FAILURE: {name:"Spark MAX power failure",root:{status:"OFF",connection:"DISCONNECTED",current:"NONE"},propagation:"POWER",propagatedEffect:{status:"OFF",connection:"DISCONNECTED",rpm:"NONE",current:"NONE"}},
    MOTOR_POWER_WIRE_DISCONNECTED: {name:"Motor power wire disconnected",root:{status:"OFF",connection:"DISCONNECTED",rpm:"NONE",current:"NONE"},propagation:"NONE"},
    MOTOR_DISCONNECTED: {name:"Motor disconnected",root:{status:"OFF",connection:"DISCONNECTED",rpm:"NONE",current:"NONE"},propagation:"NONE"},
    CAN_DISCONNECTED: {name:"CAN communication failure",root:{connection:"DISCONNECTED"},propagation:"CAN",propagatedEffect:{connection:"DISCONNECTED"}},
    ROBORIO_FAILURE: {name:"RoboRIO failure",root:{status:"OFF",connection:"DISCONNECTED"},propagation:"CAN",propagatedEffect:{connection:"DISCONNECTED"}},
    RADIO_COMMUNICATION_FAILURE: {name:"Radio communication failure",root:{status:"OFF",connection:"DISCONNECTED"},propagation:"CAN",propagatedEffect:{connection:"DISCONNECTED"}},
    MOTOR_OVERHEATED: {name:"Motor overheating",root:{temperature:"HIGH"},propagation:"NONE"},
    MOTOR_JAMMED: {name:"Motor mechanical jam",root:{rpm:"NONE",current:"HIGH"},propagation:"NONE"},
    ENCODER_FAILURE: {name:"Encoder failure",root:{encoder:"FAULT",rpm:"ERRATIC"},propagation:"NONE"}
};

function setRootFault(componentId, faultType) {
    activeFaults = [];
    resetRobotState();
    activeFaults.push({componentId, faultType});
    applyFaultPropagation();
}

function setRootFaults(faults) {
    activeFaults = [];
    resetRobotState();
    activeFaults = faults.map(fault => ({componentId: fault.componentId, faultType: fault.faultType}));
    applyFaultPropagation();
}

const dependencyGraph = {
    radio: [
        {target:"roborio", type:"CAN"}
    ],
    battery: [
        {target: "breaker", type: "POWER"},
    ],
    breaker: [
        {target: "pdp", type: "POWER"},
    ],
    pdp: [
        {target: "drive_spark_1", type: "POWER"},
        {target: "drive_spark_2", type: "POWER"},
        {target: "drive_spark_3", type: "POWER"},
        {target: "drive_spark_4", type: "POWER"},
        {target: "shooter_spark_1", type: "POWER"},
        {target: "shooter_spark_2", type: "POWER"}
    ],
    roborio: [
        {target: "drive_spark_1", type: "CAN"},
        {target: "drive_spark_2", type: "CAN"},
        {target: "drive_spark_3", type: "CAN"},
        {target: "drive_spark_4", type: "CAN"},
        {target: "shooter_spark_1", type: "CAN"},
        {target: "shooter_spark_2", type: "CAN"}
    ],
    drive_spark_1: [
        {target: "drive_motor_1", type: "POWER"},
    ],
    drive_spark_2: [
        {target: "drive_motor_2", type: "POWER"},
    ],
    drive_spark_3: [
        {target: "drive_motor_3", type: "POWER"},
    ],
    drive_spark_4: [
        {target: "drive_motor_4", type: "POWER"},
    ],
    shooter_spark_1: [
        {target: "shooter_motor_1", type: "POWER"},
    ],
    shooter_spark_2: [
        {target: "shooter_motor_2", type: "POWER"},
    ]
};

function applyFaultPropagation() {
    for (const fault of activeFaults) {
        const rootComponent = fault.componentId;
        const faultType = fault.faultType;
        const behavior = faultBehaviors[faultType];
        if (!behavior) {
            console.error("Unknown fault type:", faultType);
            continue;
        }
        const root = robotState[rootComponent];
        if (root) {
            for (const [stat, value] of Object.entries(behavior.root)) {
                if (stat in root) {
                    root[stat] = value;
                }
            }
        }
        if (behavior.propagation === "NONE") {
            continue;
        }
        const queue = [rootComponent];
        const visited = new Set();
        while (queue.length > 0) {
            const currentComponent = queue.shift();
            if (visited.has(currentComponent)) {
                continue;
            }
            visited.add(currentComponent);
            const dependencies =
                dependencyGraph[currentComponent] || [];
            for (const dependency of dependencies) {
                const target = dependency.target;
                const type = dependency.type;
                if (type !== behavior.propagation) {
                    continue;
                }
                const component = robotState[target];
                if (component) {
                    for (const [stat, value]
                        of Object.entries(behavior.propagatedEffect)) {
                        if (stat in component) {
                            component[stat] = value;
                        }
                    }
                }
                queue.push(target);
            }
        }
    }
}

const componentNames = {
    drive_motor_1:"Drive Motor 1", drive_motor_2:"Drive Motor 2",
    drive_motor_3:"Drive Motor 3", drive_motor_4:"Drive Motor 4",
    shooter_motor_1:"Shooter Motor 1", shooter_motor_2:"Shooter Motor 2",
    drive_spark_1:"Drive Spark MAX 1", drive_spark_2:"Drive Spark MAX 2",
    drive_spark_3:"Drive Spark MAX 3", drive_spark_4:"Drive Spark MAX 4",
    shooter_spark_1:"Shooter Spark MAX 1", shooter_spark_2:"Shooter Spark MAX 2",
    battery:"Battery", breaker:"Main Breaker", pdp:"PDP",
    roborio:"RoboRIO", radio:"Radio"
};

const randomCandidates = [
    {componentId:"battery", faultType:"BATTERY_VOLTAGE_LOW"},
    {componentId:"battery", faultType:"BATTERY_DISCONNECTED"},
    {componentId:"breaker", faultType:"BREAKER_TRIPPED"},
    {componentId:"pdp", faultType:"PDP_POWER_FAILURE"},
    {componentId:"roborio", faultType:"ROBORIO_FAILURE"},
    {componentId:"radio", faultType:"RADIO_COMMUNICATION_FAILURE"},
    {componentId:"roborio", faultType:"CAN_DISCONNECTED"}
];

for (let i = 1; i <= 4; i++) {
    randomCandidates.push(
        {componentId:`drive_spark_${i}`, faultType:"SPARK_POWER_FAILURE"},
        {componentId:`drive_spark_${i}`, faultType:"CAN_DISCONNECTED"}
    );
}
for (let i = 1; i <= 2; i++) {
    randomCandidates.push(
        {componentId:`shooter_spark_${i}`, faultType:"SPARK_POWER_FAILURE"},
        {componentId:`shooter_spark_${i}`, faultType:"CAN_DISCONNECTED"}
    );
}
for (const componentId of [
    "battery", "breaker", "pdp", "drive_spark_1", "drive_spark_2",
    "drive_spark_3", "drive_spark_4", "shooter_spark_1",
    "shooter_spark_2", "drive_motor_1", "drive_motor_2",
    "drive_motor_3", "drive_motor_4", "shooter_motor_1",
    "shooter_motor_2"
]) {
    randomCandidates.push({componentId, faultType:"POWER_DISCONNECTED"});
}
for (let i = 1; i <= 4; i++) {
    for (const faultType of ["MOTOR_POWER_WIRE_DISCONNECTED","MOTOR_DISCONNECTED","MOTOR_OVERHEATED","OVERHEATED","MOTOR_JAMMED","ENCODER_FAILURE"]) {
        randomCandidates.push({componentId:`drive_motor_${i}`, faultType});
    }
}
for (let i = 1; i <= 2; i++) {
    for (const faultType of ["MOTOR_POWER_WIRE_DISCONNECTED","MOTOR_DISCONNECTED","MOTOR_OVERHEATED","OVERHEATED","MOTOR_JAMMED","ENCODER_FAILURE"]) {
        randomCandidates.push({componentId:`shooter_motor_${i}`, faultType});
    }
}

function faultKey(fault) {
    return `${fault.componentId}|${fault.faultType}`;
}

const faultAnswerAliases = {
    battery: {POWER_DISCONNECTED:"BATTERY_DISCONNECTED"},
    breaker: {POWER_DISCONNECTED:"BREAKER_TRIPPED"},
    pdp: {POWER_DISCONNECTED:"PDP_POWER_FAILURE"},
    drive_spark_1: {POWER_DISCONNECTED:"SPARK_POWER_FAILURE"},
    drive_spark_2: {POWER_DISCONNECTED:"SPARK_POWER_FAILURE"},
    drive_spark_3: {POWER_DISCONNECTED:"SPARK_POWER_FAILURE"},
    drive_spark_4: {POWER_DISCONNECTED:"SPARK_POWER_FAILURE"},
    shooter_spark_1: {POWER_DISCONNECTED:"SPARK_POWER_FAILURE"},
    shooter_spark_2: {POWER_DISCONNECTED:"SPARK_POWER_FAILURE"},
    drive_motor_1: {POWER_DISCONNECTED:"MOTOR_DISCONNECTED",MOTOR_POWER_WIRE_DISCONNECTED:"MOTOR_DISCONNECTED",OVERHEATED:"MOTOR_OVERHEATED"},
    drive_motor_2: {POWER_DISCONNECTED:"MOTOR_DISCONNECTED",MOTOR_POWER_WIRE_DISCONNECTED:"MOTOR_DISCONNECTED",OVERHEATED:"MOTOR_OVERHEATED"},
    drive_motor_3: {POWER_DISCONNECTED:"MOTOR_DISCONNECTED",MOTOR_POWER_WIRE_DISCONNECTED:"MOTOR_DISCONNECTED",OVERHEATED:"MOTOR_OVERHEATED"},
    drive_motor_4: {POWER_DISCONNECTED:"MOTOR_DISCONNECTED",MOTOR_POWER_WIRE_DISCONNECTED:"MOTOR_DISCONNECTED",OVERHEATED:"MOTOR_OVERHEATED"},
    shooter_motor_1: {POWER_DISCONNECTED:"MOTOR_DISCONNECTED",MOTOR_POWER_WIRE_DISCONNECTED:"MOTOR_DISCONNECTED",OVERHEATED:"MOTOR_OVERHEATED"},
    shooter_motor_2: {POWER_DISCONNECTED:"MOTOR_DISCONNECTED",MOTOR_POWER_WIRE_DISCONNECTED:"MOTOR_DISCONNECTED",OVERHEATED:"MOTOR_OVERHEATED"}
};

function diagnosisKey(fault) {
    const canonicalType =
        faultAnswerAliases[fault.componentId]?.[fault.faultType] || fault.faultType;
    return `${fault.componentId}|${canonicalType}`;
}

function faultAnswerLabel(fault) {
    return `${componentNames[fault.componentId]} - ${faultBehaviors[fault.faultType].name}`;
}

function buildIssueDescription() {
    const abnormalComponents = [];
    for (const [componentId, state] of Object.entries(robotState)) {
        if (Object.values(state).some(value => !["NORMAL","ON","CONNECTED"].includes(value))) {
            abnormalComponents.push(componentNames[componentId] || componentId);
        }
    }
    if (abnormalComponents.length === 0) return "ISSUE: The robot is behaving inconsistently.";
    if (abnormalComponents.length === 1) {
        return `ISSUE: ${abnormalComponents[0]} is producing abnormal diagnostic readings.`;
    }
    return `ISSUE: The robot has abnormal readings across ${abnormalComponents.length} components, including ${abnormalComponents.slice(0, 3).join(", ")}.`;
}

function buildDiagnosisOptions() {
    diagnosisOptions.innerHTML = "";
    const unique = new Map();
    for (const candidate of randomCandidates) {
        unique.set(faultKey(candidate), candidate);
    }
    for (const candidate of unique.values()) {
        const label = document.createElement("label");
        label.className = "diagnosisOption";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = faultKey(candidate);
        const text = document.createElement("span");
        text.textContent = faultAnswerLabel(candidate);
        label.appendChild(checkbox);
        label.appendChild(text);
        diagnosisOptions.appendChild(label);
    }
    diagnosisMessage.textContent = "";
}

function generateRandomCase() {
    resetRobotState();
    investigatedComponents.clear();
    investigatedStats.clear();
    activeFaults = [];

    const faultCount = Math.random() < 0.72 ? 1 : 2;
    const selected = [];
    while (selected.length < faultCount) {
        const candidate = randomCandidates[Math.floor(Math.random() * randomCandidates.length)];
        if (selected.some(item => item.componentId === candidate.componentId)) continue;
        if (candidate.faultType === "CAN_DISCONNECTED" &&
            selected.some(item => item.faultType === "CAN_DISCONNECTED")) continue;
        if (candidate.faultType === "BATTERY_VOLTAGE_LOW" &&
            selected.some(item => item.faultType === "BATTERY_DISCONNECTED")) continue;
        selected.push(candidate);
    }

    activeFaults = selected;
    applyFaultPropagation();
    issueText.textContent = buildIssueDescription();
    buildDiagnosisOptions();
    updateProgress();
    diagnosticWindow.style.display = "none";
    diagnosisPanel.style.display = "none";
    diagnoseButton.style.display = "none";
    successScreen.style.display = "none";
}

function resetMatch() {
    timerRunning = false;
    activeFaults = [];
    resetRobotState();
    investigatedComponents.clear();
    investigatedStats.clear();
    diagnosticWindow.style.display = "none";
    diagnosisPanel.style.display = "none";
    diagnoseButton.style.display = "none";
    successScreen.style.display = "none";
    document.getElementById("successTitle").textContent = "DIAGNOSIS COMPLETE";
    updateProgress();
}

window.BotopsyTest = Object.freeze({
    setRootFault,
    setRootFaults,
    resetRobotState,
    generateRandomCase,
    getRobotState: () => JSON.parse(JSON.stringify(robotState)),
    getActiveFaults: () => JSON.parse(JSON.stringify(activeFaults)),
    getFaultBehaviors: () => faultBehaviors
});

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const loader = new GLTFLoader();

console.log("Loader Created");
console.log("Trying to load Model...");

loader.load(
    "models/kitbot2026.glb",
    (gltf) => {
        gltf.scene.scale.set(4, 4, 4);
        gltf.scene.rotation.x = -Math.PI / 2;
        gltf.scene.position.y = 0.2;

        scene.add(gltf.scene);

        const optimizedModel = new THREE.Group();
        optimizedModel.name = "Optimized KitBot";
        scene.add(optimizedModel);

        console.log("Preparing geometry optimization...");

        gltf.scene.updateWorldMatrix(true, true);

        const geometryGroups = new Map();

        gltf.scene.traverse((child) => {
            if (!child.isMesh) return;

            const material = child.material;

            if (!geometryGroups.has(material)) {
                geometryGroups.set(material, []);
            }

            const geometry = child.geometry.clone();
            geometry.applyMatrix4(child.matrixWorld);

            geometryGroups.get(material).push(geometry);
        });

        console.log("Geometry Groups:", geometryGroups.size);
        console.log("Merging geometry...");

        for (const [material, geometries] of geometryGroups) {
            const mergedGeometry =
                BufferGeometryUtils.mergeGeometries(
                    geometries,
                    false
                );

            if (!mergedGeometry) {
                console.error(
                    "Failed to merge geometry for:",
                    material.name
                );
                continue;
            }

            const mesh = new THREE.Mesh(
                mergedGeometry,
                material
            );

            mesh.castShadow = false;
            mesh.receiveShadow = false;

            optimizedModel.add(mesh);

            for (const geometry of  geometries) {
                geometry.dispose();
            }
        }

        console.log("Optimization complete!");

        gltf.scene.visible = false;

        let meshCount = 0;
        let triangleCount = 0;
        const materials = new Set();

        gltf.scene.traverse((child) => {
            if (child.isMesh) {
                materials.add(child.material);
                meshCount++;

                if (child.geometry.index) {
                    triangleCount += child.geometry.index.count / 3;
                } else {
                    triangleCount +=
                        child.geometry.attributes.position.count / 3;
                }

                child.frustumCulled = true;
                child.castShadow = false;
                child.receiveShadow = false;
            }
        });

        console.log("Original Mesh Count:", meshCount);
        console.log("Original Triangle Count:", triangleCount);
        console.log("Unique Materials:", materials.size);

        const box =
            new THREE.Box3().setFromObject(gltf.scene);

        const size =
            box.getSize(new THREE.Vector3());

        console.log("Model Size:", size);
    },

    undefined,

    (error) => {
        console.error(
            "An error happened while loading the model:",
            error
        );
    }
);

const floorGeometry =
    new THREE.PlaneGeometry(20, 20);

const floorMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x222222
    });

const floor =
    new THREE.Mesh(
        floorGeometry,
        floorMaterial
    );

floor.receiveShadow = true;
floor.rotation.x = -Math.PI / 2;

scene.add(floor);

const componentHitboxes = new THREE.Group();
componentHitboxes.name = "Component Hitboxes";
scene.add(componentHitboxes);

const diagnosticWindow = document.createElement("div");

diagnosticWindow.id = "diagnosticWindow";
diagnosticWindow.style.display = "none";

const closeDiagnosticButton = document.createElement("button");
closeDiagnosticButton.id = "closeDiagnosticButton";
closeDiagnosticButton.textContent = "X";

diagnosticWindow.appendChild(closeDiagnosticButton);

closeDiagnosticButton.addEventListener("click", () => {
    diagnosticWindow.style.display = "none";
});

document.body.appendChild(diagnosticWindow);

const diagnosticTitle = document.createElement("div");
diagnosticTitle.id = "diagnosticTitle";

const diagnosticStats = document.createElement("div");
diagnosticStats.id = "diagnosticStats";

diagnosticWindow.appendChild(diagnosticTitle);
diagnosticWindow.appendChild(diagnosticStats);

const progressPanel = document.createElement("div");
progressPanel.id = "progressPanel";
document.body.appendChild(progressPanel);

const diagnosisPanel = document.createElement("div");
diagnosisPanel.id = "diagnosisPanel";
diagnosisPanel.style.display = "none";

const closeDiagnosisButton = document.createElement("button");
closeDiagnosisButton.id = "closeDiagnosisButton";
closeDiagnosisButton.className = "menuCloseButton";
closeDiagnosisButton.textContent = "X";
closeDiagnosisButton.setAttribute("aria-label", "Close diagnosis menu");

const diagnosisTitle = document.createElement("div");
diagnosisTitle.id = "diagnosisTitle";
diagnosisTitle.textContent = "SELECT ACTUAL ROOT FAULTS";

const diagnosisOptions = document.createElement("div");
diagnosisOptions.id = "diagnosisOptions";

const diagnosisMessage = document.createElement("div");
diagnosisMessage.id = "diagnosisMessage";

const submitDiagnosisButton = document.createElement("button");
submitDiagnosisButton.id = "submitDiagnosisButton";
submitDiagnosisButton.textContent = "SUBMIT DIAGNOSIS";

diagnosisPanel.appendChild(diagnosisTitle);
diagnosisPanel.appendChild(closeDiagnosisButton);
diagnosisPanel.appendChild(diagnosisOptions);
diagnosisPanel.appendChild(diagnosisMessage);
diagnosisPanel.appendChild(submitDiagnosisButton);
document.body.appendChild(diagnosisPanel);

const successScreen = document.createElement("div");
successScreen.id = "successScreen";
successScreen.style.display = "none";
successScreen.innerHTML = `
    <div id="successTitle">DIAGNOSIS COMPLETE</div>
    <div id="successTime"></div>
    <div id="successRootCauses"></div>
    <button id="playAgainButton">PLAY AGAIN</button>
`;
document.body.appendChild(successScreen);

const diagnoseButton = document.createElement("button");
diagnoseButton.id = "diagnoseButton";
diagnoseButton.textContent = "DIAGNOSE";
diagnoseButton.style.display = "none";
document.body.appendChild(diagnoseButton);
 
function openDiagnosticWindow(component) {
    diagnosticWindow.style.display = "block";
    diagnosticTitle.textContent = component.userData.componentName;
    const componentId = component.userData.componentId;
    const state = robotState[componentId];
    if (!state) {
        console.error("No state found for", componentId);
        return;
    }
    investigatedComponents.add(componentId);
    for (const hitbox of componentHitboxes.children) {
        hitbox.material.color.set(0xffffff);
        hitbox.material.opacity = 0.35;
    }
    component.material.color.set(0xff1493);
    component.material.opacity = 0.65;
    diagnosticStats.innerHTML = "";
    for (const [statName, statValue] of Object.entries(state)) {
        const stat = document.createElement("div");
        stat.className = "diagnosticStat";
        stat.dataset.stat = statName;
        stat.dataset.component = componentId;
        stat.textContent = statName.toUpperCase() + " -> " + statValue;
        if (!["NORMAL","ON","CONNECTED"].includes(statValue)) {
            stat.classList.add("abnormalStat");
        }
        diagnosticStats.appendChild(stat);
    }
    updateProgress();
}
diagnosticStats.addEventListener("click", (event) => {
    const stat = event.target.closest(".diagnosticStat");
    if (!stat) return;
    investigatedStats.add(`${stat.dataset.component}|${stat.dataset.stat}`);
    stat.classList.add("inspectedStat");
    updateProgress();
});
const driveMotorHitbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.2),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);
driveMotorHitbox.position.set(0.5, 0.42, 1.35);

driveMotorHitbox.userData.componentId = "drive_motor_1";
driveMotorHitbox.userData.componentName = "Drive Motor 1";

componentHitboxes.add(driveMotorHitbox);

const driveMotorHitbox2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.2),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);
driveMotorHitbox2.position.set(-0.5, 0.42, 1.35);
driveMotorHitbox2.userData.componentId = "drive_motor_2";
driveMotorHitbox2.userData.componentName = "Drive Motor 2";

componentHitboxes.add(driveMotorHitbox2);

const driveMotorHitbox3 = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.2),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);
driveMotorHitbox3.position.set(-0.5, 0.42, 1.05);
driveMotorHitbox3.userData.componentId = "drive_motor_3";
driveMotorHitbox3.userData.componentName = "Drive Motor 3";

componentHitboxes.add(driveMotorHitbox3);

const driveMotorHitbox4 = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.2),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);
driveMotorHitbox4.position.set(0.5, 0.42, 1.05);
driveMotorHitbox4.userData.componentId = "drive_motor_4";
driveMotorHitbox4.userData.componentName = "Drive Motor 4";

componentHitboxes.add(driveMotorHitbox4);

const shooterMotorHitbox1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.2),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);
shooterMotorHitbox1.position.set(0.7, 1.5, 1.64);
shooterMotorHitbox1.userData.componentId = "shooter_motor_1";
shooterMotorHitbox1.userData.componentName = "Shooter Motor 1";

componentHitboxes.add(shooterMotorHitbox1);

const shooterMotorHitbox2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.2),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);
shooterMotorHitbox2.position.set(-0.7, 1.5, 1.64);
shooterMotorHitbox2.userData.componentId = "shooter_motor_2";
shooterMotorHitbox2.userData.componentName = "Shooter Motor 2";

componentHitboxes.add(shooterMotorHitbox2);

const batteryHitbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.37, 0.3),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);

batteryHitbox.position.set(0.4, 0.75, 0.2);
batteryHitbox.userData.componentId = "battery";
batteryHitbox.userData.componentName = "Battery";

componentHitboxes.add(batteryHitbox);

const breakerHitbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.07, 0.2),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);

breakerHitbox.position.set(-1.15, 0.7, 0.8);
breakerHitbox.userData.componentId = "breaker";
breakerHitbox.userData.componentName = "Breaker";

componentHitboxes.add(breakerHitbox);

const pdpHitbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.07, 0.3),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);

pdpHitbox.position.set(-0.125, 0.7, 0.8);
pdpHitbox.userData.componentId = "pdp";
pdpHitbox.userData.componentName = "PDP";

componentHitboxes.add(pdpHitbox);

const roboRioHitbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.07, 0.6),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);

roboRioHitbox.position.set(-0.5, 0.7, 0.25);
roboRioHitbox.userData.componentId = "roborio";
roboRioHitbox.userData.componentName = "RoboRIO";

componentHitboxes.add(roboRioHitbox);

const driveSparkHitbox1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.17, 0.2, 0.3),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);
driveSparkHitbox1.position.set(-0.8, 0.6, 0.8);
driveSparkHitbox1.userData.componentId = "drive_spark_1";
driveSparkHitbox1.userData.componentName = "Drive Spark 1";

componentHitboxes.add(driveSparkHitbox1);


const driveSparkHitbox2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.17, 0.2, 0.3),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);
driveSparkHitbox2.position.set(0.3, 0.6, 0.8);
driveSparkHitbox2.userData.componentId = "drive_spark_2";
driveSparkHitbox2.userData.componentName = "Drive Spark 2";

componentHitboxes.add(driveSparkHitbox2);

const driveSparkHitbox3 = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.2, 0.15),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);
driveSparkHitbox3.position.set(0.5, 0.6, 0.65);
driveSparkHitbox3.userData.componentId = "drive_spark_3";
driveSparkHitbox3.userData.componentName = "Drive Spark 3";

componentHitboxes.add(driveSparkHitbox3);

const driveSparkHitbox4 = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.2, 0.15),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);
driveSparkHitbox4.position.set(0.5, 0.6, 0.8);
driveSparkHitbox4.userData.componentId = "drive_spark_4";
driveSparkHitbox4.userData.componentName = "Drive Spark 4";

componentHitboxes.add(driveSparkHitbox4);

const shootSparkHitbox1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.2, 0.15),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);
shootSparkHitbox1.position.set(0.5, 0.6, 0.95);
shootSparkHitbox1.userData.componentId = "shooter_spark_1";
shootSparkHitbox1.userData.componentName = "Shoot Spark 1";

componentHitboxes.add(shootSparkHitbox1);

const shootSparkHitbox2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.2, 1.1),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);
shootSparkHitbox2.position.set(0.5, 0.6, 1.1);
shootSparkHitbox2.userData.componentId = "shooter_spark_2";
shootSparkHitbox2.userData.componentName = "Shoot Spark 2";

componentHitboxes.add(shootSparkHitbox2);

const radioHitbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.12, 0.35),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5
    })
);
radioHitbox.position.set(-0.9, 0.75, 0.25);
radioHitbox.userData.componentId = "radio";
radioHitbox.userData.componentName = "Radio";
componentHitboxes.add(radioHitbox);

function updateProgress() {
    progressPanel.textContent =
        `INVESTIGATED: ${investigatedComponents.size} components | ${investigatedStats.size} readings`;
}

diagnoseButton.addEventListener("click", () => {
    diagnosisPanel.style.display =
        diagnosisPanel.style.display === "none" ? "flex" : "none";
});

closeDiagnosisButton.addEventListener("click", () => {
    diagnosisPanel.style.display = "none";
});

submitDiagnosisButton.addEventListener("click", () => {
    const selectedKeys = new Set(
        [...diagnosisOptions.querySelectorAll("input:checked")]
            .map(input => {
                const [componentId, faultType] = input.value.split("|");
                return diagnosisKey({componentId, faultType});
            })
    );
    const requiredKeys = new Set(activeFaults.map(diagnosisKey));

    const correct =
        selectedKeys.size === requiredKeys.size &&
        [...requiredKeys].every(key => selectedKeys.has(key));

    if (!correct) {
        diagnosisMessage.textContent =
            "INCORRECT DIAGNOSIS - Keep investigating.";
        diagnosisMessage.className = "diagnosisError";
        return;
    }

    timerRunning = false;
    stopButton.style.display = "none";
    diagnosisPanel.style.display = "none";
    diagnosticWindow.style.display = "none";
    diagnoseButton.style.display = "none";

    document.getElementById("successTitle").textContent = "DIAGNOSIS COMPLETE";
    const elapsed = performance.now() - gameStartTime;
    const minutes = Math.floor(elapsed / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    const milliseconds = Math.floor(elapsed % 1000 / 10);
    const formatted =
        String(minutes).padStart(2,"0") + ":" +
        String(seconds).padStart(2,"0") + ":" +
        String(milliseconds).padStart(2,"0");

    document.getElementById("successTime").textContent =
        `FINAL TIME: ${formatted}`;
    document.getElementById("successRootCauses").innerHTML =
        activeFaults.map(faultAnswerLabel).join("<br>");
    successScreen.style.display = "flex";
});

successScreen.addEventListener("click", (event) => {
    if (event.target.id !== "playAgainButton") return;
    resetMatch();
    startButton.style.display = "block";
});

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener("click", (event) => {
    if (!timerRunning) return;

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const intersections = raycaster.intersectObjects(
        componentHitboxes.children,
        true
    );
    if (intersections.length > 0) {
        const component = intersections[0].object;

        console.log(
            "Selected:",
            component.userData.componentName,
        );

        openDiagnosticWindow(component);
    }
});

let frames = 0;
let lastTime = performance.now();

setInterval(() => {
    const now = performance.now();

    const fps =
        frames / ((now - lastTime) / 1000);

    console.log("FPS:", fps.toFixed(1));

    frames = 0;
    lastTime = now;
}, 1000);

function animate() {
    requestAnimationFrame(animate);

    frames++;

    controls.update();

    renderer.render(
        scene,
        camera
    );
}

animate();

window.addEventListener("resize", () => {
    camera.aspect =
        window.innerWidth /
        window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});