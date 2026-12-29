# Mode: `hardware` (Systems, GPUs, CUDA, OS, Networking, Distributed AI)

Soft preset modeled directly on bottleneck-driven spatial explainers (`@ZacharyLLM` style): make invisible hardware movement, memory walls, and parallel topology physically visible in 2D and 3D.

## 1. Causal Spine & Connected Story (`01_topic_map.md` & `02_script.md`)
- **Running specimen:** Anchor the entire video to **one concrete machine & workload with hard numbers** (e.g., *Sam's 70B model on one GPU at 140 GB vs 80 GB VRAM*, *one 64-byte packet crossing 3 hops*, *one 1024×1024 matmul on 8 cores*) tracked continuously across every chapter.
- **Causal chain rule (`Bottleneck → Physics/Layout → Architecture Fix → Cost of Speed`):**
  1. Put real physical numbers on stage (`GB/s`, `ms`, `Watts`, `VRAM MB`, `warp size = 32`).
  2. Hit the **exact resource wall** (compute vs memory bandwidth, PCIe vs NVLink, lock contention, fragmentation) — visualize stalls/idle red blocks.
  3. Challenge the naive fix first (*"Why not just buy a faster clock / bigger batch?"*), then pause (`PAUSE` + `RECALL`) before revealing how the real architecture changes topology.
  4. Trace how packets, warps, or KV pages physically move in the new design.
  5. Record the new cost (coordination overhead, quantization loss, tail latency) -> **forces the next chapter**.
- **Opening every chapter `N > 1`:** Resume directly inside the previous chapter's wall (*"Tensor parallelism slashed compute time, yet every layer still stalls 12 ms waiting on All-Reduce across cards..."*).
- **Final chapter ("The Whole Engine"):** Assemble the entire 3D hardware topology end-to-end (`addNode3D` + `addGrid3D` + `addPacket3D` + `MetricBox` live throughput telemetry) + real deployment config table (`TableBox`).

## 2. Visual Default Kit (overridable via `preferences.md` or `settings.json`)
- **Look & Chrome:** `slate` (`settings.look: "slate"`), full-canvas `banners: [...]`, and `QuestionMap` (`CHAPTERS` with `group` & short telemetry `tag`s like `80 GB limit`, `NVLink wall`).
- **GPU Acceleration:** `"gpu": "auto"` in `settings.json` automatically enables `--gl=vulkan` / `--gl=angle` on any chapter importing `<Scene3D>`, keeping CPU-only chapters fast.
- **Primary widgets (`Three.tsx` + `Draw.tsx`):**
  - 3D spatial layouts (`Three.tsx`): `<Scene3D>` with `orbitCamera`, `addNode3D` (`"gpu" | "server" | "router" | "db" | "laptop" | "layer"`), `addGrid3D` (SIMT threads, tensor tiles, TP×PP×DP shards), `addPacket3D` (transfers across buses), `addArrow3D`, `addAxes3D`, and crisp projected 2D `labels`.
  - Telemetry & memory maps (`Draw.tsx`): `<BlockGrid>` (VRAM pages, L1/HBM banks, buffer queues), `<MetricBox>`, `<MeterBar>` (utilization, bandwidth saturation), `<Chart2D>` (scaling / roofline / latency curves), `<CodeBox>` (kernel/CUDA/config snippet synced to hardware state).
- **Hybrid borrowing:** Mix `CodeBox`/`Terminal` whenever kernel code or driver commands control hardware state.

## 3. Goal Adjustments
- **`deep-mastery`:** Track byte counts, bandwidth math, stalls, and contrasting system architectures (`vLLM vs SGLang`, `PCIe vs NVLink`, `DMA vs PIO`).
- **`exam`:** Pair hardware diagrams with redrawn textbook/gate/architecture block diagrams (`ColumnCard`, `TableBox`) and numerical pipeline calculations (`PAUSE` before plugging numbers).
- **`curiosity`:** Lead with awe-inspiring physical limits (nanoseconds vs kilometers of wire, 10,000 cores waiting on 1 bus) and smooth 3D fly-throughs.
