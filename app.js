document.addEventListener('DOMContentLoaded', () => {
    // Component Info Data
    const componentInfo = {
        cpu: {
            title: "RISC-V Control Core",
            desc: "Handles sequential logic, OS scheduling, and dispatches instructions to the AI accelerator.",
            specs: [["Architecture", "RV64IMAFDC"], ["Clock", "1.8 GHz"], ["Role", "Sequential Plane"]]
        },
        mem: {
            title: "Shared SRAM Fabric",
            desc: "High-bandwidth, low-latency unified memory subsystem accessed by both CPU and AI Accelerator.",
            specs: [["Capacity", "4 MB"], ["Ports", "Dual-Port"], ["Role", "Data Staging"]]
        },
        noc: {
            title: "LCI Interconnect",
            desc: "High-speed network-on-chip routing data between cores and memory with deterministic latency.",
            specs: [["Bandwidth", "128 GB/s"], ["Latency", "2 Cycles"], ["Role", "Data Transfer"]]
        },
        gpu: {
            title: "AI Accelerator (SIMD)",
            desc: "Vector processing unit executing parallel math operations using Single-Instruction Multiple-Data pipelines.",
            specs: [["Compute", "SIMD MAC Array"], ["Precision", "INT8 / FP16"], ["Role", "Parallel Plane"]]
        },
        xai: {
            title: "XAI Logic Extractor",
            desc: "Hardware module that extracts feature importance and decision trees in real-time during execution.",
            specs: [["Overhead", "< 5%"], ["Function", "Explainability"], ["Role", "Trust / Safety"]]
        },
        'sram': { title: 'Shared SRAM', specs: [['Capacity', '16 MB'], ['Bandwidth', '512 GB/s']], desc: 'High-speed local cache.' },
        'fetch': { title: 'Fetch/Decode', specs: [['Fetch Width', '4 Instr'], ['Predictor', 'Tournament']], desc: 'Instruction fetch and branch prediction unit.' },
        'alu': { title: 'Integer ALU', specs: [['ALU pipelines', '2'], ['Multiplier', '1 Cycle']], desc: 'Handles standard integer and control flow instructions.' },
        'l1i': { title: 'L1-I Cache', specs: [['Capacity', '32 KB'], ['Associativity', '4-way']], desc: 'High-speed instruction cache.' },
        'l1d': { title: 'L1-D Cache', specs: [['Capacity', '32 KB'], ['Write Policy', 'Write-Back']], desc: 'High-speed data cache.' },
        'fpu': { title: 'FPU', specs: [['Precision', 'FP32/FP64'], ['Latency', '3 Cycles']], desc: 'IEEE-754 compliant floating-point processing unit.' },
        
        'memctrl': { title: 'Mem Controller', specs: [['Channels', '4'], ['Protocol', 'AXI4']], desc: 'Schedules and manages SRAM bank accesses.' },
        'dma': { title: 'DMA Engine', specs: [['Channels', '8'], ['Transfer', 'Zero-Copy']], desc: 'Direct memory access for bulk data transfers offloading the CPU.' },
        'b0': { title: 'SRAM Bank 0', specs: [['Interleaving', 'Line'], ['Ports', 'Dual']], desc: 'Interleaved SRAM storage bank.' },
        'b1': { title: 'SRAM Bank 1', specs: [['Interleaving', 'Line'], ['Ports', 'Dual']], desc: 'Interleaved SRAM storage bank.' },
        'b2': { title: 'SRAM Bank 2', specs: [['Interleaving', 'Line'], ['Ports', 'Dual']], desc: 'Interleaved SRAM storage bank.' },
        'b3': { title: 'SRAM Bank 3', specs: [['Interleaving', 'Line'], ['Ports', 'Dual']], desc: 'Interleaved SRAM storage bank.' },

        'router': { title: 'X-Bar Router', specs: [['Topology', 'Crossbar'], ['Flit Size', '128-bit']], desc: 'Routes flits across the Network-on-Chip.' },
        'arbiter': { title: 'QoS Arbiter', specs: [['Algorithm', 'Round-Robin'], ['Priority', 'Strict']], desc: 'Manages bandwidth contention.' },
        'link': { title: 'LCI PHY', specs: [['Bandwidth', '2 Tbps'], ['Energy', '0.2 pJ/b']], desc: 'Die-to-die chiplet interface.' },

        'mac': { title: 'Systolic MAC', specs: [['Array Size', '16x16'], ['Dataflow', 'Weight-Stat']], desc: 'Systolic array for high-throughput matrix multiplication.' },
        'simd': { title: 'Vector SIMD', specs: [['Lanes', 'Configurable'], ['VLEN', '2048-bit']], desc: 'Parallel vector execution units.' },
        'sfu': { title: 'SFU', specs: [['Functions', 'Sigmoid, Tanh'], ['Type', 'LUT/Taylor']], desc: 'Special Function Unit for non-linear activations.' },
        'buf': { title: 'Accumulator Buf', specs: [['Size', '256 KB'], ['Bandwidth', '4 TB/s']], desc: 'High-speed scratchpad for partial sums.' },

        'grad': { title: 'Gradient Log', specs: [['Logging', 'Deterministic'], ['Compression', 'Sparse']], desc: 'Records gradient traces directly from the SIMD ALUs.' },
        'attn': { title: 'Attention Map', specs: [['Resolution', 'Token-level'], ['Latency', '0 Cycle']], desc: 'Hardware mapping of attention weights.' },
        'pmu': { title: 'PMU', specs: [['Domains', '4'], ['Scaling', 'DVFS']], desc: 'Power Management Unit adjusting voltage/frequency.' },
        'pll': { title: 'Clock Gen', specs: [['Jitter', '< 1ps'], ['Clocks', 'Async']], desc: 'Phase-Locked Loop synthesizing system clocks.' }
    };

    const chipSvg = document.getElementById('chip-svg');
    const regions = document.querySelectorAll('.chip-region, .sub-block');
    const infoTitle = document.getElementById('infoTitle');
    const infoDesc = document.getElementById('infoDesc');
    const infoSpecs = document.getElementById('infoSpecs');

    // Interactive Chip Logic
    regions.forEach(region => {
        region.addEventListener('click', (e) => {
            e.stopPropagation();
            regions.forEach(r => r.classList.remove('active'));
            region.classList.add('active');
            chipSvg.classList.add('has-selection');

            const id = region.getAttribute('data-id');
            const data = componentInfo[id];
            
            infoTitle.innerText = data.title;
            infoDesc.innerText = data.desc;
            infoSpecs.innerHTML = data.specs.map(s => `<div class="spec-row"><span>${s[0]}</span><span>${s[1]}</span></div>`).join('');
        });

        // Hover support
        region.addEventListener('mouseenter', (e) => {
            e.stopPropagation();
            if(!chipSvg.classList.contains('has-selection')) {
                const id = region.getAttribute('data-id');
                if(componentInfo[id]) {
                    infoTitle.innerText = componentInfo[id].title;
                    infoDesc.innerText = componentInfo[id].desc;
                    infoSpecs.innerHTML = componentInfo[id].specs.map(s => `<div class="spec-row"><span>${s[0]}</span><span>${s[1]}</span></div>`).join('');
                }
            }
        });
        region.addEventListener('mouseleave', () => {
            if(!chipSvg.classList.contains('has-selection')) {
                infoTitle.innerText = "Select a component";
                infoDesc.innerText = "Hover or click on the chip diagram to view detailed specifications and functionality.";
                infoSpecs.innerHTML = "";
            }
        });
    });

    // Simulation Engine Logic
    const btn = document.getElementById('runSimBtn');
    const term = document.getElementById('termLog');
    const sleep = ms => new Promise(r => setTimeout(r, ms));

    const log = (msg, type="info") => {
        const div = document.createElement('div');
        div.className = `term-line ${type}`;
        // Simple mock timestamp
        const time = new Date().toISOString().substring(11,19);
        div.innerText = `[${time}] ${msg}`;
        term.appendChild(div);
        term.scrollTop = term.scrollHeight;
    };

    const updateGauges = (cpuSpd, gpuSpd, throttled=false) => {
        let maxCpu = 5.0, maxGpu = 3.0;
        let cOff = 125.6 - (Math.min(cpuSpd, maxCpu) / maxCpu) * 125.6;
        let gOff = 125.6 - (Math.min(gpuSpd, maxGpu) / maxGpu) * 125.6;
        let cGauge = document.getElementById('cpuGaugeVal');
        let gGauge = document.getElementById('gpuGaugeVal');
        if(cGauge && gGauge) {
            cGauge.style.strokeDashoffset = cOff;
            gGauge.style.strokeDashoffset = gOff;
            cGauge.style.stroke = throttled ? '#ef4444' : '#3b82f6';
            gGauge.style.stroke = throttled ? '#ef4444' : '#c084fc';
            document.getElementById('cpuGaugeText').innerText = cpuSpd.toFixed(1);
            document.getElementById('gpuGaugeText').innerText = gpuSpd.toFixed(1);
        }
    };
    
    // Initial idle state
    updateGauges(0.5, 0.2);

    btn.addEventListener('click', async () => {
        btn.disabled = true;
        term.innerHTML = '';
        log('Initializing hardware simulation engine...', 'info');

        let latestRunStats = { N: 0, bytes: 0, lanes: 0, ops: 0, workload: '', batch: 0, custom: [] };
        window.currentSimStats = latestRunStats; // exposing globally for the popup

        const workload = document.getElementById('workload').value;
        let N = parseInt(document.getElementById('vecSize').value);

        const setPipeline = (nodes, edges) => {
            document.querySelectorAll('.pipe-node').forEach(n => n.classList.remove('active'));
            document.querySelectorAll('.pipe-edge').forEach(e => e.classList.remove('active'));
            nodes.forEach(id => { if(document.getElementById(id)) document.getElementById(id).classList.add('active'); });
            edges.forEach(id => { if(document.getElementById(id)) document.getElementById(id).classList.add('active'); });
        };
        setPipeline([], []);
        const lanes = parseInt(document.getElementById('simdLanes').value);
        const iterCount = parseInt(document.getElementById('iterations').value) || 1;
        const customDataInput = document.getElementById('customData').value.trim();

        // System Configuration
        let cpuFreq = parseFloat(document.getElementById('cpuFreq').value);
        let gpuFreq = parseFloat(document.getElementById('gpuFreq').value);
        const sramCapMB = parseInt(document.getElementById('sramCap').value);
        const nocBw = parseInt(document.getElementById('nocBw').value);
        const ports = parseInt(document.getElementById('sramPorts').value);
        
        // Advanced Simulation Parameters
        const computeCores = parseInt(document.getElementById('computeCores').value);
        const precisionMode = document.getElementById('precisionMode').value;
        const dvfsMode = document.getElementById('dvfsMode').value;
        const qosPriority = document.getElementById('qosPriority').value;
        const faultInjection = document.getElementById('faultInjection').value;

        // Apply DVFS
        if (dvfsMode === 'performance') { cpuFreq *= 1.25; gpuFreq *= 1.25; }
        else if (dvfsMode === 'low_power') { cpuFreq *= 0.6; gpuFreq *= 0.6; }

        let customArr = [];
        if(customDataInput !== '') {
            customArr = customDataInput.split(',').map(x => parseFloat(x)).filter(x => !isNaN(x));
            if(customArr.length > 0) {
                N = customArr.length;
                document.getElementById('vecSize').value = N; 
            }
        }

        if(isNaN(N) || N < 1) { log('Error: Invalid Problem Size.', 'err'); btn.disabled = false; return; }

        // Precision Setup
        let bytesPerOp = 4; // FP32
        let compMult = 1.0;
        if (precisionMode === 'FP16') { bytesPerOp = 2; compMult = 0.6; }
        else if (precisionMode === 'INT8') { bytesPerOp = 1; compMult = 0.25; }

        // Cache & Memory Model
        const hitRate = parseFloat(document.getElementById('cacheHit').value) / 100;
        const L1_LAT = 2; const L2_LAT = 10; const DRAM_LAT = 100;
        let effectiveMemLatency = (L1_LAT * hitRate) + (L2_LAT * (1-hitRate)*0.8) + (DRAM_LAT * (1-hitRate)*0.2);

        let memLatency = Math.max(1, Math.round(effectiveMemLatency * (128 / nocBw)));
        let dataSizeMB = (N * bytesPerOp * 3 * iterCount) / (1024 * 1024);
        let dramSpill = false;
        if(dataSizeMB > sramCapMB) { dramSpill = true; memLatency *= 15; }
        memLatency = Math.ceil(memLatency / ports);

        // NoC QoS & Congestion Model
        let nocCongestion = Math.floor((dataSizeMB * 1024) / (nocBw * 10)); // scaled delay
        if (qosPriority === 'high') nocCongestion = Math.floor(nocCongestion * 0.15); // 85% delay reduction
        let nocTotalDelay = 5 + nocCongestion;

        // Ramp up gauges to active execution frequency
        updateGauges(cpuFreq, gpuFreq, false);

        await sleep(300);
        if(customArr.length > 0) {
            log(`Using Custom Array: [${customArr.join(', ')}] (N=${N})`, 'success');
        }
        log(`Params: N=${N}, Cores=${computeCores}, Precision=${precisionMode}, DVFS=${dvfsMode.toUpperCase()}`);
        if(dramSpill) {
            log(`[WARN] Working set (${dataSizeMB.toFixed(1)} MB) exceeds SRAM (${sramCapMB} MB)!`, 'warn');
            log(`[WARN] DRAM spill penalty applied! Latency spiked to ${memLatency} cyc`, 'err');
        } else {
            log(`[ARCH] Cache Hit=${(hitRate*100).toFixed(0)}%, Effective Mem Latency=${memLatency} cyc`, 'info');
        }

        setPipeline(['node-sram-read'], []);

        let cpuCyc=0, gpuCompCyc=0, gpuMemCyc=0, totalOps=0;
        let batchCount = Math.ceil(N / lanes);
        
        window.currentSimStats = { 
            N: N, 
            bytes: N * 4, 
            lanes: lanes, 
            ops: totalOps, // updated later
            workload: workload,
            batch: batchCount,
            custom: customArr,
            iters: iterCount
        };

        switch(workload) {
            case 'vec_add':
            case 'vec_sub':
            case 'vec_mul':
                totalOps = N;
                cpuCyc = N * 3; 
                gpuMemCyc = memLatency * 2; 
                gpuCompCyc = batchCount * 1; 
                log(`Task: Element-wise Vector ${workload.replace('vec_','')}`, 'success');
                break;
            case 'vec_div':
                totalOps = N;
                cpuCyc = N * 10; 
                gpuMemCyc = memLatency * 2; 
                gpuCompCyc = batchCount * 4; 
                log('Task: Element-wise Vector Division', 'success');
                break;
            case 'dot_prod':
                totalOps = N * 2; 
                cpuCyc = N * 4;
                gpuMemCyc = memLatency * 2;
                gpuCompCyc = batchCount * 1 + Math.ceil(Math.log2(lanes)); 
                log('Task: Vector Dot Product (MAC Accumulation)', 'success');
                break;
            case 'reduction':
                totalOps = N;
                cpuCyc = N * 2;
                gpuMemCyc = memLatency; 
                gpuCompCyc = batchCount * 1 + Math.ceil(Math.log2(lanes));
                log('Task: Array Reduction (Sum)', 'success');
                break;
            case 'prefix_sum':
                totalOps = N;
                cpuCyc = N * 3;
                gpuMemCyc = memLatency * 2;
                gpuCompCyc = batchCount * 2 + Math.ceil(Math.log2(lanes))*2;
                log('Task: Prefix Sum (Scan Operation)', 'success');
                break;
            case 'matmul':
                let nSq = Math.sqrt(N);
                if (!Number.isInteger(nSq)) nSq = Math.floor(nSq);
                let actualN = nSq * nSq;
                if(actualN === 0) { actualN = 1; nSq = 1; }
                totalOps = actualN * nSq * 2;
                cpuCyc = actualN * nSq * 4;
                batchCount = Math.ceil((actualN * nSq) / lanes);
                gpuMemCyc = memLatency * 3; 
                gpuCompCyc = batchCount * 2;
                log(`Task: Matrix Multiplication (${nSq}x${nSq})`, 'success');
                break;
            case 'matvec':
                let mvN = Math.floor(Math.sqrt(N));
                if (mvN === 0) mvN = 1;
                totalOps = mvN * mvN * 2;
                cpuCyc = mvN * mvN * 4;
                batchCount = Math.ceil((mvN * mvN) / lanes);
                gpuMemCyc = memLatency * 2;
                gpuCompCyc = batchCount * 2 + Math.ceil(Math.log2(lanes))*mvN;
                log(`Task: Matrix-Vector Multiplication (${mvN}x${mvN})`, 'success');
                break;
            case 'relu':
                totalOps = N;
                cpuCyc = N * 2;
                gpuMemCyc = memLatency * 2;
                gpuCompCyc = batchCount * 1;
                log('Task: ReLU Activation', 'success');
                break;
            case 'sigmoid':
            case 'tanh':
                totalOps = N * 5;
                cpuCyc = N * 15;
                gpuMemCyc = memLatency * 2;
                gpuCompCyc = batchCount * 5;
                log(`Task: ${workload} Activation`, 'success');
                break;
            case 'softmax':
                totalOps = N * 4;
                cpuCyc = N * 20;
                gpuMemCyc = memLatency * 3;
                gpuCompCyc = batchCount * 6 + Math.ceil(Math.log2(lanes));
                log('Task: Softmax Layer', 'success');
                break;
            case 'batchnorm':
                totalOps = N * 3;
                cpuCyc = N * 6;
                gpuMemCyc = memLatency * 3;
                gpuCompCyc = batchCount * 3 + Math.ceil(Math.log2(lanes));
                log('Task: Batch Normalization', 'success');
                break;
            case 'conv1d':
                totalOps = N * 3;
                cpuCyc = N * 9;
                gpuMemCyc = memLatency * 2;
                gpuCompCyc = batchCount * 3;
                log('Task: 1D Convolution (Filter=3)', 'success');
                break;
            case 'maxpool1d':
                totalOps = N;
                cpuCyc = N * 2;
                gpuMemCyc = memLatency * 2;
                gpuCompCyc = batchCount * 1;
                log('Task: Max Pooling 1D (Window=2)', 'success');
                break;
            case 'vec_norm':
                totalOps = N * 3;
                cpuCyc = N * 6;
                gpuMemCyc = memLatency * 3;
                gpuCompCyc = batchCount * 3 + Math.ceil(Math.log2(lanes));
                log('Task: L2 Vector Normalization', 'success');
                break;
            case 'bitwise':
                totalOps = N;
                cpuCyc = N * 2;
                gpuMemCyc = memLatency * 2;
                gpuCompCyc = batchCount * 1;
                log('Task: Bitwise Parallel Logic', 'success');
                break;
            case 'crypto_hash':
                totalOps = N * 10;
                cpuCyc = N * 50;
                gpuMemCyc = memLatency * 2;
                gpuCompCyc = batchCount * 20;
                log('Task: Cryptographic Hashing (Simplified)', 'success');
                break;
            case 'stress':
                totalOps = N * 10;
                cpuCyc = N * 20;
                batchCount = Math.ceil(N / lanes) * 10;
                gpuMemCyc = memLatency * 5;
                gpuCompCyc = batchCount * 2;
                log('Task: Stress Test (Extreme Data Pipeline Load)', 'warn');
                break;
        }

        // Apply iterations, core scaling, and precision
        cpuCyc = Math.ceil((cpuCyc * iterCount) / computeCores);
        gpuCompCyc = Math.ceil((gpuCompCyc * iterCount * compMult) / computeCores);
        gpuMemCyc *= iterCount;
        totalOps *= iterCount;

        // Fault Injection & Reliability Testing
        let faultPenaltyUs = 0;
        if (faultInjection === 'soft_error') {
            await sleep(300);
            log(`[FAULT] Soft error (SEU) detected in SIMD ALU! ECC correcting...`, 'warn');
            faultPenaltyUs += 5; // 5us penalty
        } else if (faultInjection === 'mem_corrupt') {
            await sleep(300);
            log(`[FAULT] Critical Memory Corruption! Pipeline flushed. Re-executing...`, 'err');
            gpuCompCyc *= 1.5; // Huge penalty
            gpuMemCyc *= 2.0;
        }

        await sleep(500);
        log(`[CPU] Sequential execution evaluated. Est cycles: ${cpuCyc.toLocaleString()}`);
        log(`[CPU] Trace: LOAD v0,0(x1) | ${workload.toUpperCase().includes('ADD')?'ADD':'MUL'}.VV v2,v0,v1 | STORE v2,0(x2)`, 'success');
        
        await sleep(400);
        log(`[LCI] Offloading parallel compute graph to AI Accelerator...`, 'info');
        setPipeline(['node-noc'], []);
        
        await sleep(400);
        log(`[MEM] Dispatching SRAM read request. Latency overhead: ${gpuMemCyc.toLocaleString()} cyc`, 'warn');
        if (qosPriority === 'high') log(`[NOC] High QoS Priority enabled. Bypassing congestion queues...`, 'success');
        log(`[NOC] Interconnect routing. Queue/Contention delay: ${nocTotalDelay.toLocaleString()} cyc`, 'warn');
        setPipeline(['node-sram-read', 'node-noc'], ['edge-1']);
        
        await sleep(500);
        let util = (N % lanes === 0) ? 100 : (N / (batchCount * lanes)) * 100;
        if(workload === 'stress') util = 99.9;
        log(`[GPU] Distributing across ${computeCores} Cores & ${lanes} SIMD lanes. Utilization: ${util.toFixed(1)}%`);
        setPipeline(['node-noc', 'node-simd'], ['edge-2']);
        
        await sleep(600);
        log(`[GPU] Executing ${batchCount * iterCount} parallel compute batches...`, 'success');
        setPipeline(['node-simd'], []);
        
        if(customArr.length > 0 && customArr.length <= 16 && iterCount === 1) {
            if(workload === 'vec_add') {
                log(`[GPU] Custom Add: ${customArr.map(x => `${x}+1=${x+1}`).join(', ')}`, 'info');
            } else if (workload === 'dot_prod') {
                let dp = customArr.reduce((a,b) => a + (b*b), 0);
                log(`[GPU] Custom Dot Product (Self): ${dp}`, 'info');
            } else if (workload === 'reduction') {
                let sum = customArr.reduce((a,b) => a+b, 0);
                log(`[GPU] Custom Reduction Sum: ${sum}`, 'info');
            }
        }
        
        if(['dot_prod', 'reduction', 'prefix_sum', 'matvec', 'softmax', 'batchnorm', 'vec_norm'].includes(workload)) {
            await sleep(300);
            log(`[GPU] Accumulating partial sums via Adder Tree...`);
            log(`[XAI] Logic Extractor logging contribution tensors & attention heatmaps...`, 'success');
            setPipeline(['node-simd', 'node-xai'], ['edge-3']);
        }
        
        await sleep(400);
        log(`[MEM] Write-back complete. Pipeline drained.`);
        setPipeline(['node-xai', 'node-sram-write'], ['edge-4']);
        
        window.currentSimStats.ops = totalOps; 
        
        // Base Times
        let totalGpu = gpuCompCyc + gpuMemCyc + nocTotalDelay;
        let cpuTimeUs = cpuCyc / (cpuFreq * 1000);
        let gpuTimeUs = (totalGpu / (gpuFreq * 1000)) + faultPenaltyUs;
        let speedup = cpuTimeUs / gpuTimeUs;

        // Energy & Power Model
        let totalTimeUs = Math.max(cpuTimeUs, gpuTimeUs) || 0.001;
        let totalBytes = window.currentSimStats.bytes * iterCount * (bytesPerOp / 4);
        let eCompute = totalOps * (0.1 * compMult); 
        let eMemory = totalBytes * 0.5; 
        let eNoC = totalBytes * 0.2; 
        
        // Multi-core and DVFS power scaling
        let activePowerMult = computeCores * (dvfsMode === 'performance' ? 1.5 : (dvfsMode === 'low_power' ? 0.6 : 1.0));
        let totalEnergy_nJ = (eCompute + eMemory + eNoC) * activePowerMult;
        let totalEnergy_uJ = totalEnergy_nJ / 1000;
        let powerWatts = (totalEnergy_nJ * 1e-9) / (totalTimeUs * 1e-6);

        // Thermal Modeling
        let coreTemp = 35 + (powerWatts * 1.5) + (computeCores * 2);
        let isThrottling = false;
        if (coreTemp > 85) {
            isThrottling = true;
            log(`[PMU] THERMAL THROTTLING ENGAGED! Core Temp > 85°C. Reducing clocks by 40%...`, 'err');
            gpuTimeUs *= 1.4; // 40% time penalty
            cpuTimeUs *= 1.4;
            speedup = cpuTimeUs / gpuTimeUs;
            coreTemp -= 15; // active cooling simulation
            powerWatts *= 0.6;
            
            // Drop gauges to throttled speeds
            updateGauges(cpuFreq * 0.6, gpuFreq * 0.6, true);
        }

        document.getElementById('mCpu').innerText = cpuCyc.toLocaleString();
        document.getElementById('mGpu').innerText = gpuCompCyc.toLocaleString();
        document.getElementById('mMem').innerText = gpuMemCyc.toLocaleString();
        document.getElementById('mCpuTime').innerText = cpuTimeUs.toLocaleString(undefined, {maximumFractionDigits:2});
        document.getElementById('mGpuTime').innerText = gpuTimeUs.toLocaleString(undefined, {maximumFractionDigits:2});
        document.getElementById('mSpeedup').innerText = speedup.toFixed(2) + "x";
        document.getElementById('mUtil').innerText = util.toFixed(1) + "%";
        document.getElementById('utilBar').style.width = util + "%";
        
        document.getElementById('mEnergy').innerText = totalEnergy_uJ.toFixed(2);
        document.getElementById('mPower').innerText = powerWatts.toFixed(2);
        
        let tempEl = document.getElementById('mTemp');
        tempEl.innerText = coreTemp.toFixed(1);
        tempEl.style.color = isThrottling ? '#f87171' : (coreTemp > 65 ? '#fbbf24' : '#60a5fa');

        // Bottleneck Analysis
        let botType = "Compute-Bound";
        let botReason = "SIMD computation dominates cycle time.";
        if (gpuMemCyc > gpuCompCyc && gpuMemCyc > nocTotalDelay) {
            botType = "Memory-Bound";
            botReason = "Memory fetch latency exceeds compute cycles.";
        } else if (nocTotalDelay > gpuCompCyc && nocTotalDelay > gpuMemCyc) {
            botType = "Interconnect-Bound";
            botReason = "NoC congestion queue dominates execution.";
        }
        
        let botClass = botType.toLowerCase();
        let statusHtml = `<span class="badge ${botClass}">${botType}</span>`;
        if (isThrottling) statusHtml += ` <span class="badge" style="background:rgba(239,68,68,0.2); color:#f87171; border:1px solid #ef4444;">Thermal Throttling</span>`;
        if (faultInjection !== 'none') statusHtml += ` <span class="badge" style="background:rgba(245,158,11,0.2); color:#fbbf24; border:1px solid #f59e0b;">Fault Corrected</span>`;
        
        statusHtml += ` <span class="text-sm" style="margin-left:0.5rem; color:#94a3b8;">${botReason}</span>`;
        document.getElementById('botStatus').innerHTML = statusHtml;
        
        let recs = [];
        if(botType === "Memory-Bound") recs.push("Increase Cache Hit Rate (optimize locality).", "Widen SRAM Ports to increase bandwidth.");
        else if(botType === "Interconnect-Bound") recs.push("Increase NoC Bandwidth or Enable High QoS.", "Reduce workload Problem Size per dispatch.");
        else recs.push("Increase SIMD Lane Count or Compute Cores.", "Lower Precision (e.g. FP16/INT8) to reduce cycles.");
        document.getElementById('recList').innerHTML = recs.map(r => `<li>${r}</li>`).join('');

        // Draw Quad Graphs & Roofline
        if(typeof drawRoofline === 'function') drawRoofline(totalOps, totalBytes, cpuFreq, gpuFreq, lanes, nocBw, totalTimeUs);
        if(typeof drawQuadGraphs === 'function') drawQuadGraphs(cpuTimeUs, gpuTimeUs, gpuMemCyc, nocTotalDelay, gpuCompCyc, util, powerWatts);

        log(`Execution Complete. Speedup: ${speedup.toFixed(2)}x | Bottleneck: ${botType}`, 'info');
        btn.disabled = false;
        setTimeout(() => {
            setPipeline([], []);
            updateGauges(0.5, 0.2); // Drop back to idle
        }, 2000);
    });

    const float32ToBinary = (num) => {
        const buffer = new ArrayBuffer(4);
        const view = new DataView(buffer);
        view.setFloat32(0, num, false);
        let bits = '';
        for (let i = 0; i < 4; i++) {
            bits += view.getUint8(i).toString(2).padStart(8, '0') + ' ';
        }
        return bits.trim();
    };

    document.querySelectorAll('.pipe-node').forEach(node => {
        node.addEventListener('click', () => {
            const id = node.id;
            const details = document.getElementById('pipeDetails');
            const title = document.getElementById('pdTitle');
            const content = document.getElementById('pdContent');
            details.style.display = 'block';

            let stats = window.currentSimStats || { N: 0, bytes: 0, lanes: 0, ops: 0, workload: 'None', batch: 0, custom: [], iters: 1 };
            
            let totalBytes = stats.bytes * stats.iters;
            let bStr = totalBytes > 0 ? `${totalBytes} Bytes (${totalBytes * 8} bits) over ${stats.iters} Loops` : 'Waiting for execution...';
            let dataRep = stats.custom.length > 0 ? stats.custom.join(', ') : `[ Float32 Array x ${stats.N} ]`;
            
            let binaryCast = "[ Execution requires real float data ]";
            if (stats.custom.length > 0) {
                binaryCast = stats.custom.slice(0, 4).map(n => float32ToBinary(n)).join('<br>');
                if (stats.custom.length > 4) binaryCast += '<br>...';
            } else if (stats.N > 0) {
                binaryCast = float32ToBinary(Math.random()) + " (Random Runtime Sample)<br>...";
            }
            
            let flitCount = Math.ceil(totalBytes / 16); // 128-bit flits

            switch(id) {
                case 'node-sram-read':
                    title.innerText = "SRAM Memory Fetch";
                    content.innerHTML = `<p>Translating logical addresses to physical banks to fetch operation vectors.</p>
                    <div class="code-block">Base Address: 0x8000_0000<br>Pipeline Loops: ${stats.iters}<br>Total Payload Size: ${bStr}<br>Raw Data Elements: ${dataRep}<br>Real IEEE-754 Binary Cast:<br>${binaryCast}</div>`;
                    break;
                case 'node-noc':
                    title.innerText = "NoC Interconnect Routing";
                    content.innerHTML = `<p>Packetizing raw IEEE-754 binary into physical NoC flits.</p>
                    <div class="code-block">Header: [DEST_ID: 0x04 (GPU)] [SRC_ID: 0x01 (MEM)]<br>Flit Stream (128-bit): ${flitCount} Total Flits Generated<br>Routing Protocol: XY Deterministic</div>`;
                    break;
                case 'node-simd':
                    title.innerText = "SIMD Compute Engine";
                    content.innerHTML = `<p>Distributing data across parallel functional units.</p>
                    <div class="code-block">Active Lanes: ${stats.lanes}<br>Batches per Loop: ${stats.batch}<br>Execution Loops: ${stats.iters}<br>Total Batches Dispatched: ${stats.batch * stats.iters}<br>Instruction: SIMD.${stats.workload.toUpperCase()}<br>Opcode execution overhead: ${stats.ops} Total Operations</div>`;
                    break;
                case 'node-xai':
                    title.innerText = "Adder Tree & XAI Extractor";
                    content.innerHTML = `<p>Performing logarithmic reduction and intercepting gradients for Explainable AI tracing.</p>
                    <div class="code-block">Reduction Depth: log2(${stats.lanes})<br>Execution Loops: ${stats.iters}<br>Gradient Snapshots Logged: ${stats.batch * stats.iters}<br>Status: Tensor Contributions Mapped</div>`;
                    break;
                case 'node-sram-write':
                    title.innerText = "SRAM Write-Back";
                    content.innerHTML = `<p>Flushing result buffers back into memory and updating cache coherence tables.</p>
                    <div class="code-block">Target Address: 0x8004_0000<br>Total Payload Written: ${totalBytes > 0 ? (totalBytes/2)+' Bytes' : '...'}<br>Execution Loops Completed: ${stats.iters}<br>State: Pipeline Drained</div>`;
                    break;
            }
        });
    });

    const drawRoofline = (ops, bytes, cpuF, gpuF, lanes, nocBw, timeUs) => {
        const canvas = document.getElementById('rooflineCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width, h = canvas.height;
        ctx.clearRect(0,0,w,h);
        
        let peakGflops = gpuF * lanes; 
        let memBw = nocBw; // GB/s
        let intensity = ops / (bytes || 1);
        let achievedGflops = (ops / (timeUs * 1000)) || 0;

        let maxInt = Math.max(10, intensity * 1.5);
        let maxPerf = Math.max(peakGflops * 1.2, achievedGflops * 1.2);

        const px = (val) => 40 + (val / maxInt) * (w - 60);
        const py = (val) => h - 30 - (val / maxPerf) * (h - 50);

        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(40, 20); ctx.lineTo(40, h-30); ctx.lineTo(w-20, h-30); ctx.stroke();
        
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2;
        ctx.beginPath();
        let ridgeInt = peakGflops / memBw;
        ctx.moveTo(px(0), py(0));
        ctx.lineTo(px(ridgeInt), py(peakGflops));
        ctx.lineTo(px(maxInt), py(peakGflops));
        ctx.stroke();

        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.arc(px(intensity), py(achievedGflops), 5, 0, Math.PI*2);
        ctx.fill();
        
        ctx.fillStyle = '#94a3b8'; ctx.font = '10px sans-serif';
        ctx.fillText(`Peak: ${peakGflops.toFixed(1)} GFLOPs`, px(ridgeInt)+5, py(peakGflops)-5);
        ctx.fillText(`Cur Wkld`, px(intensity)+8, py(achievedGflops)+3);
    };

    const drawQuadGraphs = (cT, gT, memC, nocC, compC, util, pwr) => {
        const drawBar = (id, vals, colors, labels) => {
            const ctx = document.getElementById(id).getContext('2d');
            ctx.clearRect(0,0,200,140);
            let max = Math.max(...vals, 0.01);
            vals.forEach((v, i) => {
                let h = (v/max)*100;
                ctx.fillStyle = colors[i];
                ctx.fillRect(40 + i*60, 120 - h, 40, h);
                ctx.fillStyle = '#94a3b8'; ctx.font = '10px sans-serif';
                ctx.fillText(labels[i], 35 + i*60, 135);
            });
        };
        drawBar('graphCpuGpu', [cT, gT], ['#3b82f6', '#a855f7'], ['CPU µs', 'GPU µs']);
        drawBar('graphMemBreakdown', [memC, nocC], ['#10b981', '#f59e0b'], ['MemCyc', 'NoCCyc']);
        drawBar('graphSimdUtil', [util, 100-util], ['#0ea5e9', '#1e293b'], ['Util %', 'Idle %']);
        drawBar('graphPower', [pwr], ['#ef4444'], ['Power(W)']);
    };
});
