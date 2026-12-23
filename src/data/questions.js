// Question bank per level id. Each run picks 1-5 at random.
// Generated from the legacy single-file build; edit freely.

export const QUESTION_BANK = {
  "1": [
    {
      "label": "Multi-stage",
      "lines": [
        {
          "t": "p",
          "v": "$ docker images"
        },
        {
          "t": "m",
          "v": "app-builder  latest  1.2GB"
        },
        {
          "t": "p",
          "v": "$ docker build --target prod -t app:prod ."
        },
        {
          "t": "m",
          "v": "app:prod  latest  48MB"
        }
      ],
      "q": "The prod image is 48MB vs 1.2GB builder. What technique causes this?",
      "choices": [
        {
          "t": "Multi-stage build — only the final stage artifacts are copied to the prod image",
          "c": true
        },
        {
          "t": "Alpine base image reduces size from 1.2GB to 48MB automatically",
          "c": false
        },
        {
          "t": "docker build --target flag strips unused layers from the image",
          "c": false
        }
      ],
      "ok": "Multi-stage builds use multiple FROM stages. The final stage copies only what is needed — binaries, not build tools.",
      "bad": "Alpine alone cannot shrink 1.2GB to 48MB. --target selects the stage but the size reduction comes from only copying artifacts.",
      "brief": {
        "concept": "Docker Multi-Stage Builds",
        "explain": "Multi-stage builds allow you to use a heavy build image (node, golang, maven) and copy only the compiled output into a minimal runtime image. The result is dramatically smaller images with no build tools in production.",
        "tip": "Use COPY --from=builder to copy artifacts between stages. Name stages with AS builder for clarity."
      },
      "xp": 3
    },
    {
      "label": "Volume",
      "lines": [
        {
          "t": "p",
          "v": "$ docker run -v /data:/app/data myapp"
        },
        {
          "t": "m",
          "v": "container starts fine"
        },
        {
          "t": "p",
          "v": "$ docker restart myapp"
        },
        {
          "t": "e",
          "v": "data from previous run is gone — /app/data empty"
        }
      ],
      "q": "Data disappeared after container restart. What went wrong?",
      "choices": [
        {
          "t": "The volume mount is correct but bind mounts do not persist across image rebuilds",
          "c": false
        },
        {
          "t": "The path /data on the host was not created — Docker created an empty directory",
          "c": false
        },
        {
          "t": "A named volume should be used instead: -v mydata:/app/data to persist across restarts",
          "c": true
        }
      ],
      "ok": "Named volumes (docker volume create) persist independently of containers. Bind mounts depend on the host path existing and having data.",
      "bad": "Bind mounts work fine across restarts if the host path has data. The issue is likely the host /data was empty or recreated.",
      "brief": {
        "concept": "Docker Volumes vs Bind Mounts",
        "explain": "Named volumes are managed by Docker and persist beyond container lifecycle. Bind mounts map a specific host path. If the host path is empty or recreated, data is lost. Use named volumes for persistent app data.",
        "tip": "docker volume ls and docker volume inspect show volume details and mount paths."
      },
      "xp": 3
    },
    {
      "label": "Server 01",
      "lines": [
        {
          "t": "p",
          "v": "$ docker run byterocket/app"
        },
        {
          "t": "e",
          "v": "Error: port is already allocated: 0.0.0.0:80"
        },
        {
          "t": "m",
          "v": "bind: address already in use. Exit code 125"
        }
      ],
      "q": "Port 80 is already bound on the host. What is the correct fix?",
      "choices": [
        {
          "t": "docker run --expose 80 byterocket/app",
          "c": false
        },
        {
          "t": "docker run -p 8080:80 byterocket/app",
          "c": true
        },
        {
          "t": "docker run --net=host byterocket/app",
          "c": false
        }
      ],
      "ok": "-p 8080:80 maps host port 8080 to container port 80. The container still listens on 80 internally.",
      "bad": "--expose only documents ports without binding. --net=host removes container isolation. Use -p HOST:CONTAINER.",
      "brief": {
        "concept": "Docker Port Binding",
        "explain": "Each host port can only be bound by one process at a time. When you run docker run -p 80:80 and port 80 is already in use (by nginx, another container, etc), Docker fails with 'port is already allocated'. Fix: map to a different host port with -p 8080:80. The container still listens on 80 internally.",
        "tip": "Use docker ps and ss -tlnp to see what is already using a port before binding."
      },
      "xp": 4
    },
    {
      "label": "Registry",
      "lines": [
        {
          "t": "p",
          "v": "$ docker push myrepo/api:v1.2"
        },
        {
          "t": "e",
          "v": "denied: requested access to the resource is denied"
        },
        {
          "t": "m",
          "v": "Status: 403 Forbidden — check repository permissions"
        }
      ],
      "q": "You ran docker login successfully but push is denied. What else could cause this?",
      "choices": [
        {
          "t": "The tag v1.2 is invalid — use only numeric tags",
          "c": false
        },
        {
          "t": "Authenticated but lacking write permission on that repository",
          "c": true
        },
        {
          "t": "docker push requires sudo on Linux",
          "c": false
        }
      ],
      "ok": "Authentication (who you are) and authorization (what you can do) are separate. You can be logged in but lack write access.",
      "bad": "Check repo permissions in the registry UI. Personal access tokens need write:packages or equivalent scope.",
      "brief": {
        "concept": "Docker Registry Authentication",
        "explain": "Docker registries require authentication before push or pull. docker login stores a credential token locally for the session. Without it the daemon has no credentials and the push is rejected with unauthorized.",
        "tip": "Run docker login <registry> before any push. Use docker logout to clear credentials."
      },
      "xp": 4
    },
    {
      "label": "Port Fix",
      "lines": [
        {
          "t": "p",
          "v": "$ docker run byterocket/app"
        },
        {
          "t": "e",
          "v": "Port 80 already in use"
        }
      ],
      "q": "How do you fix this port conflict?",
      "choices": [
        {
          "t": "docker run -p 8080:80 byterocket/app",
          "c": false
        },
        {
          "t": "docker run -p 80:3000 byterocket/app",
          "c": true
        },
        {
          "t": "docker restart byterocket/app",
          "c": false
        }
      ],
      "ok": "-p HOST:CONTAINER maps port 80 on the host to 3000 inside the container.",
      "bad": "-p HOST:CONTAINER. The app listens on 3000 internally and needs port 80 externally.",
      "brief": {
        "concept": "Docker Port Mapping (-p)",
        "explain": "The -p flag maps HOST:CONTAINER. The app inside listens on its own port (e.g. 3000). You expose it on a host port (e.g. 80). If that host port is already in use, docker run fails.",
        "tip": "-p HOST:CONTAINER — e.g. -p 80:3000."
      },
      "xp": 5
    },
    {
      "label": "CI Panel",
      "lines": [
        {
          "t": "p",
          "v": "$ cat .github/workflows/deploy.yml"
        },
        {
          "t": "m",
          "v": "on:"
        },
        {
          "t": "m",
          "v": "  push:"
        },
        {
          "t": "m",
          "v": "    branches: [main]"
        },
        {
          "t": "m",
          "v": "    paths-ignore: [\"docs/**\"]"
        }
      ],
      "q": "When will this workflow NOT trigger on a push to main?",
      "choices": [
        {
          "t": "When the commit message starts with [skip ci]",
          "c": false
        },
        {
          "t": "When ALL changed files are inside the docs/ folder",
          "c": true
        },
        {
          "t": "When the push contains more than 10 file changes",
          "c": false
        }
      ],
      "ok": "paths-ignore skips the workflow only when every changed file matches the pattern. A docs-only push is ignored.",
      "bad": "[skip ci] is a separate mechanism in most CI systems. paths-ignore matches against file paths of changed files.",
      "brief": {
        "concept": "GitHub Actions CI/CD Workflows",
        "explain": "A workflow YAML in .github/workflows/ defines triggers (on:push) and jobs. Jobs chain steps: build, test, deploy. Every push to the listed branch runs the full pipeline automatically. A failed step stops the job.",
        "tip": "Use needs: to make jobs depend on each other. A failed step stops that job but not unrelated jobs."
      },
      "xp": 5
    },
    {
      "label": "Dockerfile",
      "lines": [
        {
          "t": "m",
          "v": "FROM node:18"
        },
        {
          "t": "m",
          "v": "COPY . ."
        },
        {
          "t": "e",
          "v": "RUN npm install  # slow every build!"
        }
      ],
      "q": "How do you speed up this Dockerfile build?",
      "choices": [
        {
          "t": "Use --no-cache to force rebuild all layers without caching",
          "c": false
        },
        {
          "t": "COPY package*.json first, npm install, then COPY . .",
          "c": true
        },
        {
          "t": "Move COPY . . before npm install to avoid reinstalling unchanged deps",
          "c": false
        }
      ],
      "ok": "Copying package.json first lets Docker cache the npm install layer. It only re-runs when dependencies change.",
      "bad": "Layer caching: COPY package.json → RUN npm install → COPY . . Only dep changes bust the cache.",
      "brief": {
        "concept": "Docker Layer Caching",
        "explain": "Docker builds layer by layer. Each instruction is cached. Copy package.json first, run npm install, then copy source. The slow install only re-runs when dependencies actually change.",
        "tip": "Order: least-changing to most-changing for maximum cache reuse."
      },
      "xp": 5
    },
    {
      "label": "Compose",
      "lines": [
        {
          "t": "p",
          "v": "$ docker compose up"
        },
        {
          "t": "e",
          "v": "Service api depends on db but db is not healthy"
        }
      ],
      "q": "What does depends_on with condition:service_healthy do?",
      "choices": [
        {
          "t": "Starts api after db container starts, regardless of db readiness",
          "c": false
        },
        {
          "t": "Waits for the db healthcheck to pass before starting api",
          "c": true
        },
        {
          "t": "Retries the db connection until it responds on the health port",
          "c": false
        }
      ],
      "ok": "condition:service_healthy polls the healthcheck. Without it services start before dependencies are ready.",
      "bad": "depends_on with service_healthy waits for the healthcheck defined in the db service.",
      "brief": {
        "concept": "Docker Compose Health Checks",
        "explain": "depends_on controls start order but does not wait for readiness. condition:service_healthy waits until the db passes its healthcheck before starting dependent services.",
        "tip": "Define a healthcheck in the db service spec and use condition:service_healthy."
      },
      "xp": 6
    },
    {
      "label": "Server 01",
      "lines": [
        {
          "t": "p",
          "v": "$ docker ps"
        },
        {
          "t": "e",
          "v": "Error: no running containers found"
        },
        {
          "t": "p",
          "v": "$ docker images"
        },
        {
          "t": "m",
          "v": "byterocket/app   latest   a3f9b2c1"
        }
      ],
      "q": "What does this output mean?",
      "choices": [
        {
          "t": "The server has no power",
          "c": false
        },
        {
          "t": "Image exists but no container is running",
          "c": true
        },
        {
          "t": "Docker is not installed",
          "c": false
        }
      ],
      "ok": "Correct! An image is a blueprint. A container is the running instance. No container = app is down.",
      "bad": "`docker ps` lists running containers — empty means none running. But the image exists.",
      "brief": {
        "concept": "Docker Images vs Containers",
        "explain": "docker ps lists running containers. docker images lists blueprints on disk. An empty docker ps with an existing image means the app was never started or stopped. Run docker run to start a container from the image.",
        "tip": "docker ps -a shows ALL containers including stopped ones."
      },
      "xp": 4
    },
    {
      "label": "CI Panel",
      "lines": [
        {
          "t": "p",
          "v": "$ cat .github/workflows/deploy.yml"
        },
        {
          "t": "m",
          "v": "on: push"
        },
        {
          "t": "m",
          "v": "  branches: [main]"
        },
        {
          "t": "m",
          "v": "jobs: build → test → deploy"
        }
      ],
      "q": "What does this CI/CD file do?",
      "choices": [
        {
          "t": "Backs up the database on every push",
          "c": false
        },
        {
          "t": "Runs build, test, deploy on every push to main",
          "c": true
        },
        {
          "t": "Sends an email when code is pushed",
          "c": false
        }
      ],
      "ok": "Exactly! This is a GitHub Actions workflow — it automates your entire pipeline on every push to main.",
      "bad": "This is a CI/CD workflow. \"on: push\" triggers it, and the jobs are build, test, then deploy.",
      "brief": {
        "concept": "GitHub Actions CI/CD Workflows",
        "explain": "A workflow YAML in .github/workflows/ defines triggers and jobs. on:push + branches:[main] means every push to main triggers it. Jobs run in sequence: build, test, deploy.",
        "tip": "A failed step stops the job. Use needs: to make jobs depend on each other."
      },
      "xp": 5
    }
  ],
  "2": [
    {
      "label": "Istio mTLS",
      "lines": [
        {
          "t": "p",
          "v": "$ istioctl proxy-status"
        },
        {
          "t": "m",
          "v": "NAME              CDS   LDS   EDS   RDS"
        },
        {
          "t": "m",
          "v": "api-pod           SYNCED SYNCED SYNCED SYNCED"
        },
        {
          "t": "e",
          "v": "curl api-svc: upstream connect error — RBAC: access denied"
        }
      ],
      "q": "Istio proxy is synced but requests are denied. Most likely cause?",
      "choices": [
        {
          "t": "The Envoy proxy version is out of date with the control plane",
          "c": false
        },
        {
          "t": "An AuthorizationPolicy is blocking the request — check allow rules for the source",
          "c": true
        },
        {
          "t": "mTLS is disabled — enable PeerAuthentication STRICT mode",
          "c": false
        }
      ],
      "ok": "AuthorizationPolicy defines who can talk to whom. Synced proxies + RBAC denied = a policy is blocking the traffic, not a connectivity issue.",
      "bad": "Proxy sync issues cause 503 not RBAC denied. A synced proxy with access denied points to AuthorizationPolicy.",
      "brief": {
        "concept": "Istio AuthorizationPolicy",
        "explain": "Istio AuthorizationPolicy controls service-to-service access. Even with mTLS working, requests can be denied if no allow policy matches the source. Use kubectl get authorizationpolicy -A to find blocking policies.",
        "tip": "istioctl authn tls-check <pod> <svc> shows the mTLS mode. kubectl get authorizationpolicy -A shows all policies."
      },
      "xp": 4
    },
    {
      "label": "Init Container",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get pod api-xyz"
        },
        {
          "t": "m",
          "v": "Init:0/1  0  api-xyz"
        },
        {
          "t": "m",
          "v": "Init container: wait-for-db"
        },
        {
          "t": "e",
          "v": "Init:CrashLoopBackOff — nc -z postgres 5432 failed"
        }
      ],
      "q": "Pod stuck in Init phase. What do init containers do?",
      "choices": [
        {
          "t": "Run alongside the main container to provide sidecar functionality",
          "c": false
        },
        {
          "t": "Run to completion before the main container starts — used for setup and dependency checks",
          "c": true
        },
        {
          "t": "Replace the main container if it crashes more than 3 times",
          "c": false
        }
      ],
      "ok": "Init containers run sequentially to completion before the main container starts. Used for migrations, waiting for dependencies, or setup tasks.",
      "bad": "Sidecars run alongside the main container — that is not what init containers do. Init containers must exit 0 before the main container starts.",
      "brief": {
        "concept": "Kubernetes Init Containers",
        "explain": "Init containers are special containers that run before app containers. They always run to completion. If an init container fails, Kubernetes restarts the pod. Common uses: wait for database, run DB migration, fetch secrets.",
        "tip": "Use kubectl logs <pod> -c <init-container-name> to debug init container failures."
      },
      "xp": 3
    },
    {
      "label": "Resource Quota",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl create deployment api --image=nginx"
        },
        {
          "t": "e",
          "v": "Error: exceeded quota: compute-quota"
        },
        {
          "t": "m",
          "v": "requested: limits.cpu=500m, used: 1900m, limited: 2000m"
        }
      ],
      "q": "Deployment blocked by ResourceQuota. What is the fix?",
      "choices": [
        {
          "t": "Delete other deployments to free CPU quota",
          "c": false
        },
        {
          "t": "Reduce the container CPU limit in the deployment spec or request quota increase",
          "c": true
        },
        {
          "t": "ResourceQuota only applies to Pods not Deployments — use a Pod directly",
          "c": false
        }
      ],
      "ok": "ResourceQuota limits total resource consumption in a namespace. Either reduce the request or have the admin increase the quota.",
      "bad": "ResourceQuota applies to all workloads including Deployments. The fix is reducing resource requests or increasing the quota limit.",
      "brief": {
        "concept": "Kubernetes ResourceQuota",
        "explain": "ResourceQuota limits total CPU, memory, and object counts in a namespace. When a new workload would exceed the quota, it is rejected. Check: kubectl describe quota -n <namespace> to see current usage vs limits.",
        "tip": "kubectl describe resourcequota shows used vs hard limits. Work with your platform team to adjust quotas."
      },
      "xp": 3
    },
    {
      "label": "Cilium",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get pods -n kube-system | grep cilium"
        },
        {
          "t": "e",
          "v": "cilium-xxj4p  CrashLoopBackOff"
        },
        {
          "t": "m",
          "v": "Error: BPF filesystem not mounted at /sys/fs/bpf"
        }
      ],
      "q": "Cilium agent is crashing with BPF filesystem error. Root cause?",
      "choices": [
        {
          "t": "The node kernel does not support eBPF — requires Linux 4.9+",
          "c": false
        },
        {
          "t": "BPF filesystem is not mounted — add mount to node startup or use kernel 5.10+",
          "c": true
        },
        {
          "t": "Cilium requires privileged mode — add securityContext.privileged:true",
          "c": false
        }
      ],
      "ok": "Cilium requires the BPF filesystem mounted at /sys/fs/bpf. Newer kernels mount it automatically. Older kernels need it mounted explicitly.",
      "bad": "Cilium needs eBPF kernel support. Mount BPF fs or upgrade the kernel — privileged mode alone does not fix the BPF mount.",
      "brief": {
        "concept": "Cilium and eBPF Requirements",
        "explain": "Cilium uses eBPF for networking and security. It requires the BPF filesystem mounted at /sys/fs/bpf. Modern kernels (5.10+) handle this automatically. Older nodes need the mount added to their startup configuration.",
        "tip": "Use cilium status to check agent health. cilium connectivity test verifies full dataplane connectivity."
      },
      "xp": 4
    },
    {
      "label": "Istio",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get pod api-7d9f -o yaml | grep istio"
        },
        {
          "t": "m",
          "v": "annotations: sidecar.istio.io/inject: \"true\""
        },
        {
          "t": "e",
          "v": "curl api-svc → 503 upstream connect error"
        },
        {
          "t": "m",
          "v": "istio-proxy log: no healthy upstream"
        }
      ],
      "q": "Istio sidecar injected but service returns 503. Most likely cause?",
      "choices": [
        {
          "t": "The Istio VirtualService is missing a destination host definition",
          "c": false
        },
        {
          "t": "mTLS policy requires STRICT mode but the target pod has no sidecar",
          "c": true
        },
        {
          "t": "Envoy proxy version is incompatible with the control plane",
          "c": false
        }
      ],
      "ok": "STRICT mTLS rejects plain HTTP from pods without sidecars. The target must also have the istio-proxy sidecar injected.",
      "bad": "VirtualService issues cause 404 not 503. STRICT mTLS causing 503 is the most common Istio debugging scenario.",
      "brief": {
        "concept": "Istio mTLS and Sidecar Injection",
        "explain": "When Istio PeerAuthentication is set to STRICT mode, all traffic must use mTLS. If the destination pod has no sidecar injected, it cannot participate in mTLS and returns 503. Ensure sidecar injection is enabled on the destination namespace.",
        "tip": "kubectl label namespace default istio-injection=enabled to enable auto-injection. Check with kubectl get pod -o yaml | grep istio."
      },
      "xp": 4
    },
    {
      "label": "Limits",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl describe pod api-7f9b"
        },
        {
          "t": "m",
          "v": "Limits: cpu:200m memory:256Mi"
        },
        {
          "t": "m",
          "v": "Requests: cpu:50m memory:64Mi"
        },
        {
          "t": "e",
          "v": "Node pressure: pod evicted"
        }
      ],
      "q": "What is the difference between resource requests and limits in Kubernetes?",
      "choices": [
        {
          "t": "Requests are the max, limits are the min",
          "c": false
        },
        {
          "t": "Requests are for scheduling, limits are the runtime cap",
          "c": true
        },
        {
          "t": "They are the same thing",
          "c": false
        }
      ],
      "ok": "Requests tell the scheduler how much to reserve. Limits are the hard cap the kernel enforces at runtime.",
      "bad": "Requests = scheduling reservation. Limits = runtime enforcement. Set both or pods get evicted under pressure.",
      "brief": {
        "concept": "Kubernetes Resource Requests vs Limits",
        "explain": "Requests tell the scheduler how much CPU/memory to reserve on the node for placement. Limits are the hard cap enforced at runtime by the kernel cgroups. If a container exceeds its memory limit it gets OOMKilled. If it exceeds CPU limit it gets throttled.",
        "tip": "Always set both. A good rule: requests = typical usage, limits = 2x requests. Never set limits lower than requests."
      },
      "xp": 7
    },
    {
      "label": "DaemonSet",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get daemonset node-exporter"
        },
        {
          "t": "m",
          "v": "DESIRED: 4  CURRENT: 4  READY: 3"
        },
        {
          "t": "e",
          "v": "One pod stuck Pending on node worker-3"
        },
        {
          "t": "m",
          "v": "Reason: node has taint gpu=true:NoSchedule"
        }
      ],
      "q": "Why is the DaemonSet pod not running on worker-3?",
      "choices": [
        {
          "t": "The DaemonSet nodeSelector excludes nodes with the gpu=true label",
          "c": false
        },
        {
          "t": "The node has a taint that the DaemonSet does not tolerate",
          "c": true
        },
        {
          "t": "GPU nodes need a dedicated DaemonSet with nvidia runtime class",
          "c": false
        }
      ],
      "ok": "Taints prevent pods from scheduling unless they have a matching toleration. Add the tolerations field to the DaemonSet spec.",
      "bad": "The node has a NoSchedule taint. The DaemonSet needs a matching toleration to schedule on it.",
      "brief": {
        "concept": "Kubernetes DaemonSets and Taints",
        "explain": "A DaemonSet runs one pod per node. But if a node has a taint (key=value:Effect), pods without a matching toleration are rejected. This is often used for GPU nodes, spot nodes, or master nodes. Add tolerations to the DaemonSet spec to allow scheduling on tainted nodes.",
        "tip": "kubectl describe node <name> shows all taints. Add tolerations: [{key, operator, value, effect}] to the pod spec."
      },
      "xp": 7
    },
    {
      "label": "Service",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get svc"
        },
        {
          "t": "m",
          "v": "api  ClusterIP  10.96.0.1  80:8080"
        },
        {
          "t": "p",
          "v": "$ curl 10.96.0.1"
        },
        {
          "t": "e",
          "v": "curl: connection refused"
        },
        {
          "t": "m",
          "v": "No endpoints: selector app=api matches 0 pods"
        }
      ],
      "q": "The Service has no endpoints. What is most likely wrong?",
      "choices": [
        {
          "t": "The targetPort does not match the port the container listens on",
          "c": false
        },
        {
          "t": "The Service selector does not match any pod labels",
          "c": true
        },
        {
          "t": "The pod is in a different namespace than the Service selector",
          "c": false
        }
      ],
      "ok": "A Service routes to pods by label selector. If the selector matches 0 pods there are no endpoints and traffic goes nowhere.",
      "bad": "No endpoints = selector mismatch. Check kubectl get pods --show-labels and compare to the Service selector.",
      "brief": {
        "concept": "Kubernetes Service Selectors and Endpoints",
        "explain": "A Kubernetes Service finds its target pods via a label selector. If the selector does not exactly match any running pod labels, the Service has zero Endpoints and all traffic is dropped. This is one of the most common K8s debugging scenarios.",
        "tip": "kubectl get endpoints <service-name> shows the IPs. Empty = selector mismatch. Use kubectl get pods --show-labels to compare."
      },
      "xp": 7
    },
    {
      "label": "Pod-Alpha",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl describe pod api-7d9f"
        },
        {
          "t": "m",
          "v": "Last State: Terminated"
        },
        {
          "t": "m",
          "v": "  Reason: OOMKilled  Exit Code: 137"
        },
        {
          "t": "m",
          "v": "  Limits: memory 256Mi"
        },
        {
          "t": "e",
          "v": "  Usage at kill: 312Mi (exceeds limit by 56Mi)"
        }
      ],
      "q": "Pod exceeds its 256Mi memory limit and shows exit code 137. What does this mean and what happens next?",
      "choices": [
        {
          "t": "Pod is CPU-throttled until memory drops below 256Mi",
          "c": false
        },
        {
          "t": "Linux OOM killer terminates the process — Kubernetes restarts it, causing CrashLoopBackOff",
          "c": true
        },
        {
          "t": "K8s moves the pod to a node with more available memory",
          "c": false
        }
      ],
      "ok": "Exit 137 = SIGKILL from OOM killer. CPU throttles, memory kills. K8s restarts the pod leading to CrashLoopBackOff.",
      "bad": "CPU is throttled when over limit. Memory has no throttle — the kernel kills immediately. Fix: raise limits or fix the leak.",
      "brief": {
        "concept": "CrashLoopBackOff and OOMKill",
        "explain": "OOMKilled means the Linux kernel killed the container because it exceeded resources.limits.memory. Kubernetes restarts it — if it keeps crashing it enters CrashLoopBackOff. Raise the memory limit in the pod spec then find the memory leak.",
        "tip": "kubectl describe pod shows last termination reason. kubectl top pod shows live memory usage."
      },
      "xp": 6
    },
    {
      "label": "Service",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get svc"
        },
        {
          "t": "m",
          "v": "frontend   ClusterIP   10.0.0.5   80/TCP"
        },
        {
          "t": "e",
          "v": "curl http://10.0.0.5 → connection refused"
        }
      ],
      "q": "Why is the ClusterIP service unreachable from your laptop?",
      "choices": [
        {
          "t": "ClusterIP is internal-only, reachable inside the cluster",
          "c": true
        },
        {
          "t": "You need a NodePort Service to access it from outside the cluster",
          "c": false
        },
        {
          "t": "kubectl proxy must be running to forward ClusterIP traffic externally",
          "c": false
        }
      ],
      "ok": "ClusterIP is cluster-internal. Use NodePort, LoadBalancer, or kubectl port-forward to reach it externally.",
      "bad": "ClusterIP services are only reachable from inside the cluster.",
      "brief": {
        "concept": "Kubernetes Service Types",
        "explain": "ClusterIP is cluster-internal only. To reach from a laptop: kubectl port-forward (dev), NodePort, or LoadBalancer (production).",
        "tip": "ClusterIP = internal. NodePort = exposes on every node. LoadBalancer = cloud-managed LB."
      },
      "xp": 6
    },
    {
      "label": "ConfigMap",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get configmap app-config"
        },
        {
          "t": "e",
          "v": "Error: configmap \"app-config\" not found"
        },
        {
          "t": "p",
          "v": "$ kubectl get pods"
        },
        {
          "t": "e",
          "v": "pod/api  CrashLoopBackOff — env var DB_HOST missing"
        }
      ],
      "q": "The app crashes because app-config ConfigMap is missing. How do you create it?",
      "choices": [
        {
          "t": "kubectl create secret generic app-config --from-literal=DB_HOST=db",
          "c": false
        },
        {
          "t": "kubectl create configmap app-config --from-literal=DB_HOST=postgres-svc",
          "c": true
        },
        {
          "t": "kubectl apply -f pod.yml --force",
          "c": false
        }
      ],
      "ok": "kubectl create configmap app-config --from-literal=KEY=VALUE creates the missing ConfigMap. Pod will pick it up on restart.",
      "bad": "The pod needs a ConfigMap, not a Secret. Use kubectl create configmap with the missing env var.",
      "brief": {
        "concept": "ConfigMaps and Missing Environment Variables",
        "explain": "When a pod references a ConfigMap that does not exist, it fails to start — the env var it needs is never injected. The fix is to create the ConfigMap with the expected key/value pairs. kubectl create configmap is the fastest way.",
        "tip": "kubectl describe pod shows exactly which ConfigMap or Secret is missing under Events."
      },
      "xp": 7
    },
    {
      "label": "HPA",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get hpa api-hpa"
        },
        {
          "t": "m",
          "v": "TARGETS: <unknown>/70%  REPLICAS: 2"
        },
        {
          "t": "p",
          "v": "$ kubectl top pod"
        },
        {
          "t": "e",
          "v": "error: metrics not available: metrics.k8s.io not registered"
        }
      ],
      "q": "HPA shows <unknown> CPU and kubectl top errors. Root cause?",
      "choices": [
        {
          "t": "metrics-server is not installed or not running in the cluster",
          "c": true
        },
        {
          "t": "The pod resource limits are not set — HPA cannot calculate percentage",
          "c": false
        },
        {
          "t": "HPA needs a custom metrics adapter for CPU scaling",
          "c": false
        }
      ],
      "ok": "HPA reads from metrics-server. Without it TARGETS shows <unknown> and scaling never happens regardless of load.",
      "bad": "CPU percentage HPA works with metrics-server only. Check: kubectl top nodes. If it fails, install metrics-server first.",
      "brief": {
        "concept": "Horizontal Pod Autoscaler (HPA)",
        "explain": "HPA watches a metric and adds replicas. To prevent flapping it has a stabilization window — 3 minutes for scale-up by default. Tune scaleUp.stabilizationWindowSeconds.",
        "tip": "Also check metrics-server is running: kubectl get pods -n kube-system."
      },
      "xp": 7
    },
    {
      "label": "RBAC",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get pods --as=svc-account"
        },
        {
          "t": "e",
          "v": "pods is forbidden: cannot list pods"
        }
      ],
      "q": "How do you grant a ServiceAccount permission to list pods?",
      "choices": [
        {
          "t": "Create a ClusterRole with pods/list and bind it at cluster scope",
          "c": false
        },
        {
          "t": "Create a Role with pods/list verb and bind with RoleBinding",
          "c": true
        },
        {
          "t": "Add the ServiceAccount to system:masters group via ClusterRoleBinding",
          "c": false
        }
      ],
      "ok": "RBAC: Role defines permissions, RoleBinding links the Role to a ServiceAccount.",
      "bad": "Create a Role with verbs:[list] on pods, bind it via RoleBinding to the ServiceAccount.",
      "brief": {
        "concept": "Kubernetes RBAC",
        "explain": "A Role defines allowed verbs (get, list, delete) on resources (pods, secrets). A RoleBinding attaches the Role to a ServiceAccount. ClusterRole/ClusterRoleBinding are cluster-wide.",
        "tip": "Always use least privilege — only the exact verbs and resources needed."
      },
      "xp": 3
    },
    {
      "label": "PVC",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get pvc"
        },
        {
          "t": "e",
          "v": "data-pvc   Pending   no persistent volumes available"
        }
      ],
      "q": "Why is the PVC stuck in Pending?",
      "choices": [
        {
          "t": "The StorageClass provisioner is still creating the PV — wait for it",
          "c": false
        },
        {
          "t": "No PV matches the claim — fix StorageClass or pre-create a PV",
          "c": true
        },
        {
          "t": "Access mode RWX is not supported by this StorageClass provisioner",
          "c": false
        }
      ],
      "ok": "Pending PVC = no matching PV. StorageClass must support dynamic provisioning or pre-create a PV.",
      "bad": "Check StorageClass supports dynamic provisioning or pre-create a matching PersistentVolume.",
      "brief": {
        "concept": "PersistentVolumes and Claims",
        "explain": "A PVC requests storage. Kubernetes binds it to a matching PV. If no PV exists and the StorageClass has no provisioner, the PVC stays Pending indefinitely.",
        "tip": "kubectl get storageclass — look for a PROVISIONER column."
      },
      "xp": 7
    },
    {
      "label": "Pod-Alpha",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get pods"
        },
        {
          "t": "e",
          "v": "pod/app-7d9f  CrashLoopBackOff"
        },
        {
          "t": "p",
          "v": "$ kubectl logs app-7d9f"
        },
        {
          "t": "e",
          "v": "OOMKilled: container exceeded memory limit"
        }
      ],
      "q": "What caused the CrashLoopBackOff?",
      "choices": [
        {
          "t": "The pod has no network access",
          "c": false
        },
        {
          "t": "The container ran out of memory",
          "c": true
        },
        {
          "t": "The image was deleted",
          "c": false
        }
      ],
      "ok": "Correct! OOMKilled means Out Of Memory Killed. You need to increase the memory limit in the pod spec.",
      "bad": "OOMKilled = Out Of Memory Killed. The container exceeded its memory resource limit.",
      "brief": {
        "concept": "CrashLoopBackOff and OOMKill",
        "explain": "CrashLoopBackOff = container keeps crashing and Kubernetes restarts it with increasing delays. OOMKilled = Linux kernel killed the process because it exceeded resources.limits.memory. Raise the memory limit, then find the memory leak.",
        "tip": "kubectl describe pod shows last termination reason. kubectl top pod shows live memory."
      },
      "xp": 6
    },
    {
      "label": "Service-Mesh",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get svc"
        },
        {
          "t": "m",
          "v": "frontend   ClusterIP   10.0.0.5   80/TCP"
        },
        {
          "t": "p",
          "v": "$ curl http://10.0.0.5"
        },
        {
          "t": "e",
          "v": "connection refused"
        }
      ],
      "q": "Why is the ClusterIP service unreachable?",
      "choices": [
        {
          "t": "ClusterIP services are internal-only and reachable from within the cluster",
          "c": true
        },
        {
          "t": "The service needs a LoadBalancer type to work",
          "c": false
        },
        {
          "t": "Port 80 is blocked by the firewall",
          "c": false
        }
      ],
      "ok": "Exactly! ClusterIP is internal. To access from outside, use NodePort or LoadBalancer, or kubectl port-forward.",
      "bad": "ClusterIP services ARE reachable — but only from inside the cluster. That is the issue here.",
      "brief": {
        "concept": "Kubernetes Service Types",
        "explain": "ClusterIP creates a virtual IP reachable only inside the cluster. Nothing outside can reach it. To expose externally use NodePort, LoadBalancer, or kubectl port-forward for debugging.",
        "tip": "ClusterIP = internal. LoadBalancer = cloud LB. NodePort = port on every node."
      },
      "xp": 6
    },
    {
      "label": "ConfigMap",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get configmap app-config"
        },
        {
          "t": "e",
          "v": "Error: configmap \"app-config\" not found"
        },
        {
          "t": "p",
          "v": "$ kubectl get secret db-creds"
        },
        {
          "t": "m",
          "v": "NAME       TYPE    DATA   AGE"
        },
        {
          "t": "m",
          "v": "db-creds   Opaque  2      3d"
        }
      ],
      "q": "What is the difference between a ConfigMap and a Secret?",
      "choices": [
        {
          "t": "ConfigMaps are for config data; Secrets for sensitive data like passwords",
          "c": true
        },
        {
          "t": "Secrets are stored in plain text unlike ConfigMaps",
          "c": false
        },
        {
          "t": "They are identical — just different names",
          "c": false
        }
      ],
      "ok": "Correct! ConfigMaps hold non-sensitive config. Secrets hold sensitive data and are base64-encoded (not encrypted by default, but RBAC-protected).",
      "bad": "ConfigMaps = general config. Secrets = sensitive data (passwords, tokens). Both are Kubernetes objects.",
      "brief": {
        "concept": "ConfigMaps vs Secrets",
        "explain": "ConfigMaps store plain config: hostnames, feature flags, config files. Secrets store sensitive data: passwords, tokens, certs. Both inject as env vars or mounted files. Secrets have extra RBAC protection and can be encrypted at rest. base64 is encoding, NOT encryption.",
        "tip": "Never put passwords in ConfigMaps. Use Secrets or an external vault."
      },
      "xp": 7
    }
  ],
  "3": [
    {
      "label": "SAST",
      "lines": [
        {
          "t": "p",
          "v": "$ semgrep --config=auto src/"
        },
        {
          "t": "m",
          "v": "[HIGH] SQL injection: user input in raw query"
        },
        {
          "t": "m",
          "v": "src/api/users.py:42"
        },
        {
          "t": "e",
          "v": "CI failed: security policy requires 0 HIGH findings"
        }
      ],
      "q": "SAST scan found SQL injection. What is SAST?",
      "choices": [
        {
          "t": "Static Application Security Testing — scans source code for vulnerabilities without running it",
          "c": true
        },
        {
          "t": "Security Automated Smoke Testing — runs the app in a sandbox and checks for crashes",
          "c": false
        },
        {
          "t": "A runtime agent that monitors the app in production for attacks",
          "c": false
        }
      ],
      "ok": "SAST scans source code statically — no need to run the app. Catches injection flaws, hardcoded secrets, insecure patterns.",
      "bad": "Runtime agents are RASP or DAST not SAST. SAST is purely static code analysis — it never executes the code.",
      "brief": {
        "concept": "Static Application Security Testing (SAST)",
        "explain": "SAST tools (Semgrep, SonarQube, CodeQL) analyse source code without executing it. They find SQL injection, XSS, hardcoded secrets, and insecure patterns. Run in CI to catch security issues before deployment.",
        "tip": "Fix: use parameterised queries — cursor.execute(\"SELECT * FROM users WHERE id=%s\", (user_id,))"
      },
      "xp": 3
    },
    {
      "label": "Artifact",
      "lines": [
        {
          "t": "p",
          "v": "$ docker build -t app:$GIT_SHA ."
        },
        {
          "t": "m",
          "v": "Successfully built a3f9b2c1"
        },
        {
          "t": "p",
          "v": "$ docker push myrepo/app:$GIT_SHA"
        },
        {
          "t": "m",
          "v": "Pushed to registry"
        },
        {
          "t": "e",
          "v": "Next job: image not found: myrepo/app:$GIT_SHA"
        }
      ],
      "q": "Second CI job cannot find the image pushed by the first job. Most likely cause?",
      "choices": [
        {
          "t": "The second job runs on a different runner and GIT_SHA env var is not passed between jobs",
          "c": false
        },
        {
          "t": "Docker images pushed to a registry are only available after a 5-minute propagation delay",
          "c": false
        },
        {
          "t": "GIT_SHA is evaluated differently between jobs — pass it as a job output or use a fixed tag",
          "c": true
        }
      ],
      "ok": "Environment variables set in one job are not automatically available in another. Pass values via outputs or artifacts.",
      "bad": "Registry propagation is instant not 5 minutes. The issue is variable scoping between jobs in GitHub Actions.",
      "brief": {
        "concept": "CI/CD Job Artifacts and Variable Passing",
        "explain": "In GitHub Actions, each job runs in isolation. Environment variables and computed values from one job must be explicitly passed to the next using outputs: and needs:. Use echo \"SHA=$VALUE\" >> $GITHUB_OUTPUT then reference with ${{ needs.job1.outputs.SHA }}.",
        "tip": "Use jobs.<job>.outputs to pass values between jobs. jobs.<job>.needs to declare dependencies."
      },
      "xp": 3
    },
    {
      "label": "OpenTofu",
      "lines": [
        {
          "t": "p",
          "v": "$ tofu init"
        },
        {
          "t": "m",
          "v": "Initializing provider plugins..."
        },
        {
          "t": "e",
          "v": "Error: Failed to query available provider packages"
        },
        {
          "t": "m",
          "v": "registry.opentofu.org: no such host"
        }
      ],
      "q": "OpenTofu cannot reach the provider registry. What is OpenTofu?",
      "choices": [
        {
          "t": "A HashiCorp product that replaces Terraform Enterprise",
          "c": false
        },
        {
          "t": "The open-source fork of Terraform maintained by the Linux Foundation after BSL license change",
          "c": true
        },
        {
          "t": "A Terraform wrapper that adds extra state management features",
          "c": false
        }
      ],
      "ok": "OpenTofu is the open-source Terraform fork created after HashiCorp changed Terraform to BSL license in 2023. Maintained by Linux Foundation.",
      "bad": "OpenTofu is not a HashiCorp product. It is a community fork — fully compatible with Terraform HCL but with its own registry and roadmap.",
      "brief": {
        "concept": "OpenTofu — Terraform Open-Source Fork",
        "explain": "In 2023 HashiCorp changed Terraform from MPL-2.0 to the Business Source License (BSL), restricting commercial use. The community forked it as OpenTofu under the Linux Foundation. OpenTofu is HCL-compatible with Terraform but has its own provider registry.",
        "tip": "OpenTofu providers are at registry.opentofu.org. Use --upgrade flag to force re-download of provider index."
      },
      "xp": 3
    },
    {
      "label": "Backstage",
      "lines": [
        {
          "t": "m",
          "v": "# Backstage catalog-info.yaml"
        },
        {
          "t": "m",
          "v": "apiVersion: backstage.io/v1alpha1"
        },
        {
          "t": "m",
          "v": "kind: Component"
        },
        {
          "t": "e",
          "v": "Error: Entity validation failed — missing required annotation backstage.io/techdocs-ref"
        }
      ],
      "q": "Backstage entity fails validation. What is Backstage used for?",
      "choices": [
        {
          "t": "A Kubernetes dashboard alternative for viewing pod metrics",
          "c": false
        },
        {
          "t": "An internal developer portal — service catalog, docs, and scaffolding in one place",
          "c": true
        },
        {
          "t": "A GitOps tool that syncs Backstage catalog entries to Kubernetes",
          "c": false
        }
      ],
      "ok": "Backstage is a developer portal platform by Spotify. It centralises service catalog, TechDocs, and scaffolding templates for internal developer experience.",
      "bad": "Backstage is a developer portal not a monitoring or GitOps tool. It improves developer experience through discoverability and self-service.",
      "brief": {
        "concept": "Backstage Developer Portal",
        "explain": "Backstage is an open-source platform by Spotify for building internal developer portals. It provides a service catalog (who owns what), TechDocs (docs-as-code), and software templates for self-service scaffolding.",
        "tip": "catalog-info.yaml registers a service in the Backstage catalog. The techdocs-ref annotation tells Backstage where to find the docs."
      },
      "xp": 3
    },
    {
      "label": "Helm",
      "lines": [
        {
          "t": "p",
          "v": "$ helm upgrade my-app ./chart"
        },
        {
          "t": "e",
          "v": "Error: UPGRADE FAILED"
        },
        {
          "t": "e",
          "v": "rendered manifests contain a resource that already exists"
        },
        {
          "t": "m",
          "v": "ConfigMap \"app-config\" in namespace default"
        }
      ],
      "q": "Helm upgrade fails because a resource already exists outside the release. How do you fix it?",
      "choices": [
        {
          "t": "helm upgrade --force deletes and recreates the conflicting resource",
          "c": false
        },
        {
          "t": "Delete the resource manually then let Helm recreate it on upgrade",
          "c": false
        },
        {
          "t": "kubectl annotate to add the Helm ownership labels, then re-upgrade",
          "c": true
        }
      ],
      "ok": "Adopt the resource into the Helm release by adding meta.helm.sh/release-name and release-namespace annotations and the helm.sh/chart label.",
      "bad": "Force or reinstall causes downtime. Annotate the resource to transfer ownership to Helm, then upgrade cleanly.",
      "brief": {
        "concept": "Helm Release Ownership",
        "explain": "Helm tracks resources it owns via annotations (meta.helm.sh/release-name). If a resource exists without those annotations Helm refuses to manage it. The fix: kubectl annotate the resource with the correct Helm labels so Helm adopts it into the release.",
        "tip": "Use helm template to preview what Helm will render before upgrading. Add --dry-run to catch conflicts."
      },
      "xp": 3
    },
    {
      "label": "Helm Values",
      "lines": [
        {
          "t": "p",
          "v": "$ helm install api ./chart -f prod.yaml"
        },
        {
          "t": "m",
          "v": "image: myrepo/api:latest"
        },
        {
          "t": "e",
          "v": "Pods keep restarting — wrong env in container"
        },
        {
          "t": "m",
          "v": "Expected DB_HOST=prod-db, got DB_HOST=dev-db"
        }
      ],
      "q": "Helm installed with wrong values. What is the fastest fix?",
      "choices": [
        {
          "t": "Rebuild the Docker image with correct env vars",
          "c": false
        },
        {
          "t": "helm upgrade api ./chart -f prod.yaml --set env.DB_HOST=prod-db",
          "c": true
        },
        {
          "t": "kubectl edit deployment and change the env manually",
          "c": false
        }
      ],
      "ok": "helm upgrade with --set or -f values file updates the release in place. Much cleaner than manual kubectl edits.",
      "bad": "Never edit K8s resources managed by Helm manually — Helm will overwrite on next upgrade. Use helm upgrade.",
      "brief": {
        "concept": "Helm Upgrades and Values Override",
        "explain": "Helm uses values.yaml as defaults. You override with -f myvalues.yaml or --set key=value. After install, use helm upgrade to apply changes — Helm will diff and patch only what changed.",
        "tip": "helm get values <release> shows what values were used in the last install/upgrade."
      },
      "xp": 7
    },
    {
      "label": "Git-Server",
      "lines": [
        {
          "t": "p",
          "v": "$ git push origin main"
        },
        {
          "t": "e",
          "v": "! [rejected] main -> main (non-fast-forward)"
        },
        {
          "t": "m",
          "v": "remote: 3 commits ahead of your local branch"
        },
        {
          "t": "m",
          "v": "hint: Integrate remote changes before pushing"
        }
      ],
      "q": "Remote has 3 commits you lack, you have 2 local commits. Best approach for a clean history?",
      "choices": [
        {
          "t": "git push --force-with-lease — safe force that checks for concurrent pushes",
          "c": false
        },
        {
          "t": "git pull --rebase origin main then push — replays your commits on top",
          "c": true
        },
        {
          "t": "git fetch origin && git merge origin/main — preserves all history",
          "c": false
        }
      ],
      "ok": "git pull --rebase replays your 2 commits on top of the 3 remote commits giving a clean linear history with no merge commit.",
      "bad": "force-with-lease still overwrites colleagues work. Merge creates an extra merge commit. Rebase is cleanest for shared branches.",
      "brief": {
        "concept": "Git Non-Fast-Forward and Rebase",
        "explain": "Non-fast-forward means the remote has commits your local branch does not. git pull --rebase fetches those commits and replays your local commits on top, keeping a clean linear history. Force push overwrites the remote and erases other engineers work.",
        "tip": "git push --force-with-lease fails if the remote changed since your last fetch — safer than --force."
      },
      "xp": 5
    },
    {
      "label": "Build Runner",
      "lines": [
        {
          "t": "p",
          "v": "$ npm run build"
        },
        {
          "t": "e",
          "v": "FATAL ERROR: heap out of memory"
        }
      ],
      "q": "How do you fix Node.js heap OOM in CI?",
      "choices": [
        {
          "t": "Use --max-workers=2 in Jest to reduce parallel memory consumption",
          "c": false
        },
        {
          "t": "Set NODE_OPTIONS=\"--max-old-space-size=4096\"",
          "c": true
        },
        {
          "t": "Use --heap-prof to profile allocations and find the memory leak first",
          "c": false
        }
      ],
      "ok": "NODE_OPTIONS=--max-old-space-size=4096 gives Node 4GB heap.",
      "bad": "NODE_OPTIONS increases the V8 heap limit — the standard CI fix.",
      "brief": {
        "concept": "Node.js V8 Heap Limit",
        "explain": "V8 heap is ~1.5GB by default. Large builds exhaust it. NODE_OPTIONS=--max-old-space-size=4096 raises it to 4GB.",
        "tip": "Set in CI env vars. Check if the build itself has a memory leak too."
      },
      "xp": 6
    },
    {
      "label": "Deploy Gate",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl rollout status deploy/api"
        },
        {
          "t": "e",
          "v": "error: exceeded progress deadline"
        }
      ],
      "q": "Production is broken. Fastest recovery command?",
      "choices": [
        {
          "t": "kubectl delete deployment api",
          "c": false
        },
        {
          "t": "kubectl rollout undo deployment/api",
          "c": true
        },
        {
          "t": "kubectl apply -f deploy.yml --force",
          "c": false
        }
      ],
      "ok": "kubectl rollout undo reverts to the previous known-good ReplicaSet instantly.",
      "bad": "rollout undo is safest. delete = downtime, --force is risky.",
      "brief": {
        "concept": "Kubernetes Rolling Deployment Rollback",
        "explain": "kubectl rollout undo scales the previous ReplicaSet back up instantly with zero downtime.",
        "tip": "kubectl rollout history deployment/api. Use --to-revision=N for specific version."
      },
      "xp": 6
    },
    {
      "label": "Secrets Scan",
      "lines": [
        {
          "t": "p",
          "v": "$ git push origin main"
        },
        {
          "t": "e",
          "v": "Push rejected: AWS_SECRET_ACCESS_KEY found in config.js"
        }
      ],
      "q": "Correct response to a leaked secret in git history?",
      "choices": [
        {
          "t": "git push --no-verify to bypass",
          "c": false
        },
        {
          "t": "Remove secret, rotate the key, use env vars / secrets manager",
          "c": true
        },
        {
          "t": "Encrypt the file and push again",
          "c": false
        }
      ],
      "ok": "Remove from history with BFG or filter-branch, rotate the key immediately, use env vars.",
      "bad": "Never bypass. Remove, rotate, and use a vault — the key is already compromised.",
      "brief": {
        "concept": "Secret Scanning and Rotation",
        "explain": "A committed secret is compromised forever even if deleted in a later commit. Rotate the key immediately AND purge it from git history with BFG or git filter-repo.",
        "tip": "Use pre-commit hooks (detect-secrets, truffleHog) to catch secrets before commit."
      },
      "xp": 7
    },
    {
      "label": "Cache",
      "lines": [
        {
          "t": "m",
          "v": "- uses: actions/cache@v3"
        },
        {
          "t": "m",
          "v": "  key: ${{ hashFiles(\"package-lock.json\") }}"
        },
        {
          "t": "e",
          "v": "Cache miss every run"
        }
      ],
      "q": "Why does the cache miss on every run?",
      "choices": [
        {
          "t": "The cache key uses runner.os which differs between workflow runs",
          "c": false
        },
        {
          "t": "npm install modifies package-lock.json, changing the hash",
          "c": true
        },
        {
          "t": "Use restore-keys as fallback so partial cache hits still work",
          "c": false
        }
      ],
      "ok": "If npm install modifies package-lock.json, the next run gets a different hash = cache miss. Use restore-keys fallback.",
      "bad": "hashFiles on package-lock.json fails if the file is modified during the run.",
      "brief": {
        "concept": "GitHub Actions Cache Keys",
        "explain": "The cache action uses a key to identify entries. If npm install modifies package-lock.json, the hash changes next run, busting the cache. Use restore-keys as a fallback.",
        "tip": "restore-keys: ${{ runner.os }}-node- hits a partial cache even on full key miss."
      },
      "xp": 6
    },
    {
      "label": "Branch Policy",
      "lines": [
        {
          "t": "m",
          "v": "branch-protection-rule:"
        },
        {
          "t": "m",
          "v": "  require-status-checks: true"
        },
        {
          "t": "e",
          "v": "PR merge blocked: required check failing"
        }
      ],
      "q": "What does require-status-checks enforce?",
      "choices": [
        {
          "t": "Required reviewers must approve before status checks run in the PR",
          "c": false
        },
        {
          "t": "CI checks must pass before merging to protected branch",
          "c": true
        },
        {
          "t": "Status checks block force pushes but still allow admin overrides",
          "c": false
        }
      ],
      "ok": "require-status-checks blocks merges until specified CI jobs pass. Core of trunk-based dev.",
      "bad": "Status checks enforce CI passing before merge. Separate from required reviewers.",
      "brief": {
        "concept": "Branch Protection and Status Checks",
        "explain": "Branch protection prevents direct pushes and requires CI to pass before merging. require-status-checks blocks merges until specified workflow jobs succeed.",
        "tip": "Combine status checks with required reviewers for a strong merge gate."
      },
      "xp": 6
    },
    {
      "label": "Git-Server",
      "lines": [
        {
          "t": "p",
          "v": "$ git push origin main"
        },
        {
          "t": "e",
          "v": "rejected: non-fast-forward"
        },
        {
          "t": "m",
          "v": "hint: pull before pushing"
        }
      ],
      "q": "How do you resolve this git push rejection?",
      "choices": [
        {
          "t": "git push --force origin main",
          "c": false
        },
        {
          "t": "git pull --rebase origin main && git push",
          "c": true
        },
        {
          "t": "git reset --hard origin/main",
          "c": false
        }
      ],
      "ok": "Correct! git pull --rebase fetches remote changes and replays your commits on top, keeping a clean history.",
      "bad": "Force push can overwrite teammates' commits. The safe fix is git pull --rebase && git push.",
      "brief": {
        "concept": "Git Non-Fast-Forward and Rebase",
        "explain": "Non-fast-forward = remote has commits you don't. git pull --rebase replays your commits on top. Force push overwrites the remote and erases others' work.",
        "tip": "git push --force-with-lease fails if the remote changed since your last fetch."
      },
      "xp": 5
    },
    {
      "label": "Build Runner",
      "lines": [
        {
          "t": "p",
          "v": "$ npm run build"
        },
        {
          "t": "e",
          "v": "FATAL ERROR: Reached heap limit"
        },
        {
          "t": "e",
          "v": "JavaScript heap out of memory"
        },
        {
          "t": "m",
          "v": "Build failed at 89%"
        }
      ],
      "q": "How do you fix Node.js heap out of memory in CI?",
      "choices": [
        {
          "t": "Add more RAM to the build server",
          "c": false
        },
        {
          "t": "Set NODE_OPTIONS=\"--max-old-space-size=4096\"",
          "c": true
        },
        {
          "t": "Downgrade Node.js version",
          "c": false
        }
      ],
      "ok": "Yes! NODE_OPTIONS=--max-old-space-size=4096 gives Node 4GB heap. Perfect for large CI builds.",
      "bad": "NODE_OPTIONS=\"--max-old-space-size=4096\" is the standard fix — it increases the V8 heap limit.",
      "brief": {
        "concept": "Node.js V8 Heap Limit in CI",
        "explain": "V8 has a default heap limit of ~1.5GB. Large CI builds exhaust it. NODE_OPTIONS=--max-old-space-size=4096 raises the limit to 4GB before the process starts.",
        "tip": "Set NODE_OPTIONS in CI environment variables, not in package.json."
      },
      "xp": 6
    },
    {
      "label": "Deploy Gate",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl rollout status deploy/api"
        },
        {
          "t": "e",
          "v": "Waiting for rollout to finish..."
        },
        {
          "t": "e",
          "v": "error: deployment \"api\" exceeded progress deadline"
        },
        {
          "t": "m",
          "v": "Rollout did not complete within 600s"
        }
      ],
      "q": "Production is broken. What is the fastest recovery command?",
      "choices": [
        {
          "t": "kubectl delete deployment api",
          "c": false
        },
        {
          "t": "kubectl rollout undo deployment/api",
          "c": true
        },
        {
          "t": "kubectl apply -f deploy.yml --force",
          "c": false
        }
      ],
      "ok": "Correct! kubectl rollout undo instantly reverts to the previous known-good ReplicaSet — zero downtime rollback.",
      "bad": "kubectl rollout undo is the fastest safe rollback. Delete would cause full downtime; --force is risky.",
      "brief": {
        "concept": "Zero-Downtime Kubernetes Rollback",
        "explain": "kubectl rollout undo scales the previous ReplicaSet back up instantly. No new image pull, zero downtime. The old ReplicaSet is always preserved in deployment history.",
        "tip": "kubectl rollout history deployment/api shows available revisions. Use --to-revision=N to pick one."
      },
      "xp": 6
    }
  ],
  "4": [
    {
      "label": "S3 Lifecycle",
      "lines": [
        {
          "t": "p",
          "v": "$ aws s3 ls s3://logs-bucket --recursive | wc -l"
        },
        {
          "t": "m",
          "v": "4821903 objects"
        },
        {
          "t": "e",
          "v": "S3 bill: $847/month for storage"
        },
        {
          "t": "m",
          "v": "Most objects older than 90 days, never accessed"
        }
      ],
      "q": "S3 costs $847/month for rarely accessed old logs. Cheapest fix?",
      "choices": [
        {
          "t": "Delete all objects older than 90 days with aws s3 rm --recursive",
          "c": false
        },
        {
          "t": "Add a lifecycle policy to transition to Glacier after 30 days, delete after 365",
          "c": true
        },
        {
          "t": "Enable S3 Intelligent-Tiering on the bucket to auto-optimise costs",
          "c": false
        }
      ],
      "ok": "S3 Lifecycle policies automatically move objects to cheaper storage tiers or delete them based on age — zero manual work.",
      "bad": "Deleting logs may violate compliance requirements. Intelligent-Tiering has per-object monitoring fees that can exceed savings for small objects.",
      "brief": {
        "concept": "S3 Lifecycle Policies",
        "explain": "S3 Lifecycle rules automatically transition objects between storage classes (Standard → Standard-IA → Glacier → Deep Archive) based on age, or delete them. Glacier is ~$0.004/GB vs Standard $0.023/GB — 80% cheaper for archives.",
        "tip": "aws s3api put-bucket-lifecycle-configuration --bucket <n> --lifecycle-configuration file://lifecycle.json"
      },
      "xp": 3
    },
    {
      "label": "EKS IRSA",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl exec -it pod -- aws s3 ls"
        },
        {
          "t": "e",
          "v": "Unable to locate credentials"
        },
        {
          "t": "m",
          "v": "Pod has no IAM permissions"
        },
        {
          "t": "m",
          "v": "EC2 node role does not have S3 access"
        }
      ],
      "q": "Pod needs S3 access. Best practice in EKS?",
      "choices": [
        {
          "t": "Add S3 policy to the EC2 node instance role",
          "c": false
        },
        {
          "t": "Mount AWS credentials as a Kubernetes Secret into the pod",
          "c": false
        },
        {
          "t": "Use IRSA — annotate the ServiceAccount with the IAM role ARN",
          "c": true
        }
      ],
      "ok": "IRSA maps a Kubernetes ServiceAccount to an IAM role. The pod gets temporary credentials scoped only to that role — no node-wide permissions.",
      "bad": "Adding to the node role gives all pods on that node the permission — violates least privilege. Never mount long-lived credentials as secrets.",
      "brief": {
        "concept": "IAM Roles for Service Accounts (IRSA)",
        "explain": "IRSA lets pods in EKS assume IAM roles directly via OIDC federation. Annotate the ServiceAccount with eks.amazonaws.com/role-arn and the pod gets temporary scoped credentials. No credentials stored anywhere.",
        "tip": "eksctl create iamserviceaccount --name <sa> --namespace <ns> --cluster <cluster> --attach-policy-arn <arn> --approve"
      },
      "xp": 3
    },
    {
      "label": "Crossplane",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get managed"
        },
        {
          "t": "m",
          "v": "RDSInstance/prod-db   READY:False  SYNCED:True"
        },
        {
          "t": "e",
          "v": "Message: cannot create: operation error RDS: CreateDB, no subnets in VPC"
        },
        {
          "t": "m",
          "v": "Crossplane provider-aws version: v0.34.0"
        }
      ],
      "q": "Crossplane RDS instance fails to create. What is Crossplane?",
      "choices": [
        {
          "t": "An AWS-native tool for managing RDS instances via CloudFormation",
          "c": false
        },
        {
          "t": "A Kubernetes-native control plane that provisions cloud infrastructure via CRDs",
          "c": true
        },
        {
          "t": "A Terraform provider that runs inside Kubernetes pods",
          "c": false
        }
      ],
      "ok": "Crossplane extends Kubernetes with CRDs for cloud resources. You manage AWS/GCP/Azure infrastructure using kubectl and YAML — GitOps for cloud infra.",
      "bad": "Crossplane is not AWS-native and not Terraform. It is a Kubernetes operator that maps CRDs to cloud API calls using providers.",
      "brief": {
        "concept": "Crossplane — Kubernetes-Native Infrastructure",
        "explain": "Crossplane is an open-source Kubernetes add-on that lets you manage cloud infrastructure (RDS, S3, VPCs) using Kubernetes CRDs and controllers. Providers (like provider-aws) translate CRDs into cloud API calls. Infrastructure becomes part of your GitOps workflow.",
        "tip": "Crossplane Compositions let you create opinionated abstractions — e.g. a \"Database\" CRD that provisions RDS + subnet group + parameter group together."
      },
      "xp": 4
    },
    {
      "label": "AWS Console",
      "lines": [
        {
          "t": "p",
          "v": "$ aws s3 cp file.txt s3://bucket/"
        },
        {
          "t": "e",
          "v": "AccessDenied: PutObject"
        }
      ],
      "q": "Most likely cause of S3 AccessDenied?",
      "choices": [
        {
          "t": "Bucket policy denies access even though the IAM role has s3:PutObject",
          "c": false
        },
        {
          "t": "IAM role lacks s3:PutObject on the bucket",
          "c": true
        },
        {
          "t": "The IAM role has s3:PutObject but the bucket is in a different region",
          "c": false
        }
      ],
      "ok": "IAM role needs explicit s3:PutObject permission for that bucket ARN.",
      "bad": "Access Denied = missing IAM permission. Check policy for s3:PutObject on the bucket ARN.",
      "brief": {
        "concept": "AWS IAM Permissions",
        "explain": "Every AWS API call is checked against IAM policies. s3:PutObject must be allowed on the bucket ARN. No matching Allow = Access Denied.",
        "tip": "Use IAM Policy Simulator to test. aws sts get-caller-identity confirms which role is active."
      },
      "xp": 7
    },
    {
      "label": "Terraform",
      "lines": [
        {
          "t": "p",
          "v": "$ terraform apply"
        },
        {
          "t": "e",
          "v": "Error acquiring the state lock"
        },
        {
          "t": "m",
          "v": "Lock Info: ID: 8f3a2b1c-dead-beef-..."
        },
        {
          "t": "m",
          "v": "Who: CI/CD pipeline (crashed 20 minutes ago)"
        }
      ],
      "q": "CI pipeline crashed and left the lock. You confirmed no apply is running. Correct action?",
      "choices": [
        {
          "t": "Delete the lock file from the S3 bucket directly with aws s3 rm",
          "c": false
        },
        {
          "t": "terraform force-unlock 8f3a2b1c-dead-beef-... after confirming no apply is running",
          "c": true
        },
        {
          "t": "Re-run terraform init to clear the stuck lock",
          "c": false
        }
      ],
      "ok": "terraform force-unlock <LockID> is the designed safe command. The Lock ID is shown in the error output.",
      "bad": "Manually deleting from S3 bypasses Terraform safety checks. terraform init only reinitialises providers, not locks.",
      "brief": {
        "concept": "Terraform State Locking",
        "explain": "Terraform locks state before applying to prevent corruption. If a process crashes the lock gets stuck. terraform force-unlock <LockID> releases it.",
        "tip": "S3 + DynamoDB for remote state — the Lock ID is visible in the error message."
      },
      "xp": 7
    },
    {
      "label": "ALB Health",
      "lines": [
        {
          "t": "p",
          "v": "$ aws elbv2 describe-target-health"
        },
        {
          "t": "e",
          "v": "Target: i-0abc123  Status: unhealthy"
        },
        {
          "t": "m",
          "v": "Reason: Target.FailedHealthChecks"
        }
      ],
      "q": "First thing to check for unhealthy ALB targets?",
      "choices": [
        {
          "t": "Security group blocking health check port",
          "c": true
        },
        {
          "t": "Health check path returns 301 redirect instead of 200",
          "c": false
        },
        {
          "t": "Instance userdata script failed so the app never started",
          "c": false
        }
      ],
      "ok": "Most ALB health check failures are SG rules blocking the health check port from the ALB SG.",
      "bad": "Check SG first — instance SG must allow inbound from the ALB on the health check port.",
      "brief": {
        "concept": "AWS ALB Target Health Checks",
        "explain": "An ALB sends health checks to each target. If the target fails to respond — wrong port, SG blocking — it's marked unhealthy. Most common cause: SG not allowing health check traffic.",
        "tip": "Instance SG must allow inbound from ALB SG on the health check port."
      },
      "xp": 3
    },
    {
      "label": "IAM Role",
      "lines": [
        {
          "t": "p",
          "v": "$ aws sts get-caller-identity"
        },
        {
          "t": "m",
          "v": "Account: 123456789"
        },
        {
          "t": "e",
          "v": "$ aws ec2 describe-instances → UnauthorizedOperation"
        }
      ],
      "q": "What principle should govern IAM role permissions?",
      "choices": [
        {
          "t": "Grant AdministratorAccess for simplicity",
          "c": false
        },
        {
          "t": "Least privilege — only the exact actions needed",
          "c": true
        },
        {
          "t": "Copy permissions from a similar role",
          "c": false
        }
      ],
      "ok": "Least privilege: grant only the minimum permissions required. Reduces blast radius if credentials leak.",
      "bad": "Least privilege is non-negotiable. Broad permissions = massive blast radius on compromise.",
      "brief": {
        "concept": "Principle of Least Privilege",
        "explain": "Least privilege = only the minimum permissions needed. Broad permissions mean a compromised credential can destroy everything. Narrow permissions limit blast radius.",
        "tip": "Use IAM Access Analyzer to find overly permissive policies."
      },
      "xp": 7
    },
    {
      "label": "Cost Alert",
      "lines": [
        {
          "t": "w",
          "v": "AWS Cost Alert: $4,200 unexpected spend"
        },
        {
          "t": "m",
          "v": "Service: EC2   Region: us-east-1"
        },
        {
          "t": "e",
          "v": "Untagged instances: 47"
        }
      ],
      "q": "How do you prevent uncontrolled cloud spend?",
      "choices": [
        {
          "t": "Set a billing alarm and delete untagged resources",
          "c": false
        },
        {
          "t": "Enforce tagging policies, use budgets with alerts, and review Cost Explorer weekly",
          "c": true
        },
        {
          "t": "Switch to reserved instances immediately",
          "c": false
        }
      ],
      "ok": "Tag enforcement + budget alerts + regular Cost Explorer review is the FinOps trifecta.",
      "bad": "Tagging policies + budget alerts + Cost Explorer review catches runaway spend early.",
      "brief": {
        "concept": "Cloud FinOps and Cost Management",
        "explain": "Cloud costs grow silently without visibility. Tag everything, set budget alerts, review Cost Explorer weekly. Untagged resources are impossible to attribute.",
        "tip": "Enforce tagging with AWS Config rules or SCPs."
      },
      "xp": 3
    },
    {
      "label": "VPC Flow",
      "lines": [
        {
          "t": "p",
          "v": "$ aws ec2 describe-flow-logs"
        },
        {
          "t": "m",
          "v": "No flow logs found for vpc-abc123"
        },
        {
          "t": "e",
          "v": "Security team: REJECT traffic undetected"
        },
        {
          "t": "m",
          "v": "Cannot investigate — no visibility into network traffic"
        }
      ],
      "q": "Flow logs are missing and REJECT traffic is going undetected. How do you fix it?",
      "choices": [
        {
          "t": "Restart the VPC to regenerate flow logs automatically",
          "c": false
        },
        {
          "t": "aws ec2 create-flow-logs --resource-id vpc-abc123 --traffic-type ALL --log-destination-type cloud-watch-logs",
          "c": true
        },
        {
          "t": "Enable CloudTrail — it captures all VPC network traffic",
          "c": false
        }
      ],
      "ok": "create-flow-logs enables capture of ACCEPT and REJECT traffic. Without it security teams are blind to network anomalies.",
      "bad": "CloudTrail logs API calls, not network traffic. Flow logs must be explicitly enabled per VPC — they are off by default.",
      "brief": {
        "concept": "Enabling VPC Flow Logs",
        "explain": "VPC Flow Logs are disabled by default. You must explicitly enable them per VPC, subnet, or ENI. They capture source IP, dest IP, port, protocol, and ACCEPT/REJECT action. Without them, REJECT traffic from security group rules is invisible.",
        "tip": "Use --traffic-type ALL to capture both ACCEPT and REJECT. Send to CloudWatch Logs for real-time alerts or S3 for Athena queries."
      },
      "xp": 7
    },
    {
      "label": "AWS Console",
      "lines": [
        {
          "t": "p",
          "v": "$ aws s3 cp file.txt s3://bucket/file.txt"
        },
        {
          "t": "e",
          "v": "An error occurred (AccessDenied)"
        },
        {
          "t": "e",
          "v": "when calling PutObject: Access Denied"
        }
      ],
      "q": "What is the most likely cause of S3 AccessDenied?",
      "choices": [
        {
          "t": "S3 bucket does not exist",
          "c": false
        },
        {
          "t": "IAM role lacks s3:PutObject permission on the bucket",
          "c": true
        },
        {
          "t": "AWS CLI is outdated",
          "c": false
        }
      ],
      "ok": "Exactly! The IAM role attached to the instance or user needs explicit s3:PutObject permission for that bucket ARN.",
      "bad": "Access Denied = insufficient IAM permissions. Check the role's policy for s3:PutObject on the bucket ARN.",
      "brief": {
        "concept": "AWS IAM Access Denied",
        "explain": "Every AWS API call is checked against IAM policies. The caller needs an explicit Allow for the action on the resource ARN. For S3 uploads, the role needs s3:PutObject on the bucket ARN. No matching Allow = Access Denied.",
        "tip": "Use IAM Policy Simulator to test permissions without making real API calls."
      },
      "xp": 7
    },
    {
      "label": "Terraform",
      "lines": [
        {
          "t": "p",
          "v": "$ terraform apply"
        },
        {
          "t": "e",
          "v": "Error: Error locking state"
        },
        {
          "t": "e",
          "v": "state blob is already locked"
        },
        {
          "t": "m",
          "v": "Lock ID: abc-123-xyz"
        }
      ],
      "q": "How do you resolve a stuck Terraform state lock?",
      "choices": [
        {
          "t": "Delete the tfstate file and start over",
          "c": false
        },
        {
          "t": "terraform force-unlock <Lock ID>",
          "c": true
        },
        {
          "t": "Run terraform destroy first",
          "c": false
        }
      ],
      "ok": "Correct! terraform force-unlock releases a stuck lock. Always verify no other apply is actually running first.",
      "bad": "terraform force-unlock <ID> releases the stale lock. Never delete tfstate — you'll lose track of real infra.",
      "brief": {
        "concept": "Terraform State Locking",
        "explain": "Terraform acquires a lock before applying changes to prevent simultaneous applies corrupting state. If a process crashes mid-apply the lock gets stuck. terraform force-unlock <LockID> releases it.",
        "tip": "Use S3 + DynamoDB for remote state in teams. The Lock ID appears in the error message."
      },
      "xp": 7
    },
    {
      "label": "Load Balancer",
      "lines": [
        {
          "t": "p",
          "v": "$ aws elbv2 describe-target-health"
        },
        {
          "t": "e",
          "v": "Target: i-0abc123  Status: unhealthy"
        },
        {
          "t": "m",
          "v": "Reason: Target.FailedHealthChecks"
        }
      ],
      "q": "What should you check first for unhealthy ALB targets?",
      "choices": [
        {
          "t": "Security group rules blocking health check port",
          "c": true
        },
        {
          "t": "The AMI is corrupted",
          "c": false
        },
        {
          "t": "The VPC CIDR is wrong",
          "c": false
        }
      ],
      "ok": "Correct! Most ALB health check failures are security groups blocking the health check port from the ALB's SG.",
      "bad": "Check security groups first — the instance SG must allow inbound traffic from the ALB on the health check port.",
      "brief": {
        "concept": "AWS ALB Target Health Checks",
        "explain": "An ALB sends health check requests to each target. If the target fails to respond — wrong port, app not ready, Security Group blocking — it is marked unhealthy. Most common cause: Security Group not allowing inbound health check traffic.",
        "tip": "Instance SG must allow inbound from ALB SG on the health check port."
      },
      "xp": 3
    }
  ],
  "5": [
    {
      "label": "Vault",
      "lines": [
        {
          "t": "p",
          "v": "$ vault kv get secret/app/db"
        },
        {
          "t": "m",
          "v": "Key     Value"
        },
        {
          "t": "m",
          "v": "password  prod-db-pass-123"
        },
        {
          "t": "e",
          "v": "App pod env: DB_PASS hardcoded in deployment.yaml — found in git history"
        }
      ],
      "q": "DB password committed to git. Correct long-term fix?",
      "choices": [
        {
          "t": "Rotate the password immediately and use Kubernetes Secrets instead",
          "c": false
        },
        {
          "t": "Use Vault with the Vault Agent Injector — inject secrets as env vars at pod startup",
          "c": true
        },
        {
          "t": "Base64 encode the password before storing in the deployment YAML",
          "c": false
        }
      ],
      "ok": "Vault Agent Injector annotates pods to fetch secrets from Vault at runtime — secrets never touch Git or etcd.",
      "bad": "Kubernetes Secrets are base64 not encrypted by default — still visible in etcd. Vault provides proper secret management with rotation.",
      "brief": {
        "concept": "HashiCorp Vault Secret Injection",
        "explain": "Vault stores secrets encrypted with access control and audit logging. The Vault Agent Injector runs as a webhook — when a pod with vault annotations is created, it injects a sidecar that fetches secrets and writes them as files or env vars. Secrets never live in Git.",
        "tip": "Annotate pods with vault.hashicorp.com/agent-inject: \"true\" and vault.hashicorp.com/role: \"app\""
      },
      "xp": 3
    },
    {
      "label": "TF Workspace",
      "lines": [
        {
          "t": "p",
          "v": "$ terraform workspace list"
        },
        {
          "t": "m",
          "v": "  default"
        },
        {
          "t": "m",
          "v": "* staging"
        },
        {
          "t": "p",
          "v": "$ terraform apply"
        },
        {
          "t": "e",
          "v": "Error: applying to production resources from staging workspace"
        }
      ],
      "q": "Terraform applied staging config to prod resources. How do workspaces help?",
      "choices": [
        {
          "t": "Workspaces isolate state files — each workspace has its own state, preventing cross-environment changes",
          "c": true
        },
        {
          "t": "Workspaces are just labels — they do not prevent applying to wrong resources",
          "c": false
        },
        {
          "t": "Use terraform env instead of workspace — workspaces are deprecated",
          "c": false
        }
      ],
      "ok": "Workspaces give each environment its own isolated state file. You cannot accidentally apply staging state to production when on different workspaces.",
      "bad": "Workspaces do isolate state — but you still need workspace-specific variable files to prevent resource overlap.",
      "brief": {
        "concept": "Terraform Workspaces",
        "explain": "Terraform workspaces maintain separate state files for the same configuration. terraform workspace select prod switches context. Each workspace tracks its own resources independently. Combined with variable files per workspace, this cleanly separates environments.",
        "tip": "terraform workspace new prod; terraform workspace select prod; terraform apply -var-file=prod.tfvars"
      },
      "xp": 3
    },
    {
      "label": "Rollout",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl rollout status deployment/api"
        },
        {
          "t": "m",
          "v": "Waiting: 2/5 new replicas updated"
        },
        {
          "t": "m",
          "v": "5 old replicas pending termination..."
        },
        {
          "t": "e",
          "v": "Blocked for 45 minutes — old pods will not terminate"
        }
      ],
      "q": "New pods run fine but old pods refuse to terminate during rollout. Most likely cause?",
      "choices": [
        {
          "t": "A PodDisruptionBudget is blocking termination to maintain minimum availability",
          "c": true
        },
        {
          "t": "Kubernetes waits for old pods to drain connections for 24h by default",
          "c": false
        },
        {
          "t": "The old ReplicaSet is pinned by a Helm annotation",
          "c": false
        }
      ],
      "ok": "A PodDisruptionBudget (PDB) blocks termination when removing a pod would violate minAvailable. Check: kubectl get pdb.",
      "bad": "Default terminationGracePeriodSeconds is 30s not 24h. Check PDB first: kubectl describe pdb shows what is blocking.",
      "brief": {
        "concept": "Kubernetes Rolling Update Rollback",
        "explain": "A rolling update gradually replaces old pods with new ones. If new pods crash, the rollout stalls — old pods are still running so there is no full outage yet. kubectl rollout undo immediately scales the old ReplicaSet back up and the new one down.",
        "tip": "Check why new pods crash first: kubectl logs <new-pod> and kubectl describe pod <new-pod>."
      },
      "xp": 7
    },
    {
      "label": "Karpenter",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get nodes"
        },
        {
          "t": "e",
          "v": "node/ip-10-0-1-42  NotReady  5m"
        },
        {
          "t": "m",
          "v": "reason: NodeRegistrationChecks failed"
        }
      ],
      "q": "Karpenter node stuck NotReady. Most likely cause?",
      "choices": [
        {
          "t": "AMI missing kubelet/containerd bootstrap scripts",
          "c": true
        },
        {
          "t": "Provisioner has no nodeSelector",
          "c": false
        },
        {
          "t": "Too many pods scheduled",
          "c": false
        }
      ],
      "ok": "Karpenter launches EC2 directly. Bad AMI or missing bootstrap userdata = node never joins.",
      "bad": "Most common cause: bad AMI or missing bootstrap userdata. Node must self-register via kubelet scripts.",
      "brief": {
        "concept": "Karpenter Node Bootstrapping",
        "explain": "Karpenter provisions EC2 directly and needs bootstrap userdata to install kubelet and containerd. If the AMI or userdata is wrong, the instance starts but never joins the cluster.",
        "tip": "Use EKS-optimised AMIs. Check Karpenter logs: kubectl logs -n karpenter deploy/karpenter"
      },
      "xp": 3
    },
    {
      "label": "TF Drift",
      "lines": [
        {
          "t": "p",
          "v": "$ terraform plan"
        },
        {
          "t": "w",
          "v": "resource drift detected: aws_security_group.app"
        },
        {
          "t": "m",
          "v": "ingress rule added manually in console"
        }
      ],
      "q": "How should you handle Terraform resource drift?",
      "choices": [
        {
          "t": "terraform apply -refresh=false to skip drift detection and apply",
          "c": false
        },
        {
          "t": "terraform refresh then import or reconcile before applying",
          "c": true
        },
        {
          "t": "Use terraform state rm then re-import to reconcile the drifted resource",
          "c": false
        }
      ],
      "ok": "terraform refresh syncs state with reality. Then codify the change or revert it with apply.",
      "bad": "Drift must be reconciled. refresh shows real state. Codify or revert — never leave drift.",
      "brief": {
        "concept": "Terraform Resource Drift",
        "explain": "Drift = manual changes outside Terraform. terraform plan shows the diff. Codify the change or revert it with apply. Never leave drift unresolved.",
        "tip": "Enable drift detection in Terraform Cloud or AWS Config."
      },
      "xp": 3
    },
    {
      "label": "Docker Build",
      "lines": [
        {
          "t": "p",
          "v": "$ docker build -t app ."
        },
        {
          "t": "m",
          "v": "Sending build context to Docker daemon 1.2GB"
        },
        {
          "t": "e",
          "v": "Build context is huge"
        }
      ],
      "q": "Best way to reduce Docker build context size?",
      "choices": [
        {
          "t": "Move .dockerignore entries to a subdirectory to scope the build context",
          "c": false
        },
        {
          "t": "Add .dockerignore to exclude node_modules, .git, logs",
          "c": true
        },
        {
          "t": "Use multi-stage builds to separate build dependencies from runtime",
          "c": false
        }
      ],
      "ok": ".dockerignore stops heavy dirs from being sent to the daemon. Smaller context = faster builds.",
      "bad": ".dockerignore excludes node_modules, .git etc from the build context.",
      "brief": {
        "concept": ".dockerignore and Build Context",
        "explain": "docker build sends the entire build directory to the Docker daemon. Without .dockerignore, node_modules and .git (potentially gigabytes) are sent unnecessarily. .dockerignore works like .gitignore — list paths to exclude.",
        "tip": "Always ignore node_modules, .git, dist, coverage, *.log. Check context size in: Sending build context to Docker daemon X MB."
      },
      "xp": 3
    },
    {
      "label": "ECR Auth",
      "lines": [
        {
          "t": "p",
          "v": "$ docker pull 123.ecr.aws/app:latest"
        },
        {
          "t": "e",
          "v": "no basic auth credentials"
        }
      ],
      "q": "How do you authenticate to AWS ECR?",
      "choices": [
        {
          "t": "docker login with your AWS password",
          "c": false
        },
        {
          "t": "aws ecr get-login-password | docker login --username AWS --password-stdin <ecr-uri>",
          "c": true
        },
        {
          "t": "Set AWS_ACCESS_KEY in docker config",
          "c": false
        }
      ],
      "ok": "ECR uses temporary tokens via get-login-password piped to docker login. Tokens expire every 12h.",
      "bad": "ECR tokens are temporary. Use aws ecr get-login-password piped to docker login.",
      "brief": {
        "concept": "AWS ECR Authentication",
        "explain": "ECR uses IAM-based auth. aws ecr get-login-password generates a temporary token valid 12 hours. Pipe it to docker login with --username AWS.",
        "tip": "Automate: aws ecr get-login-password | docker login --username AWS --password-stdin <uri>"
      },
      "xp": 3
    },
    {
      "label": "Spot",
      "lines": [
        {
          "t": "w",
          "v": "EC2 Spot interruption: 2-min warning received"
        },
        {
          "t": "m",
          "v": "Workload: batch processing job"
        },
        {
          "t": "e",
          "v": "Job failed mid-run"
        }
      ],
      "q": "How should batch jobs handle Spot interruptions?",
      "choices": [
        {
          "t": "Use SQS to queue work so interrupted jobs restart automatically",
          "c": false
        },
        {
          "t": "Checkpoint progress and use Spot interruption handler to drain gracefully",
          "c": true
        },
        {
          "t": "Set interruption behavior to stop to preserve state on the EBS volume",
          "c": false
        }
      ],
      "ok": "Checkpointing + graceful drain on the 2-min warning lets Spot jobs resume from where they stopped.",
      "bad": "Handle the 2-min warning: drain the node, checkpoint state. Then resume on a new Spot or On-Demand.",
      "brief": {
        "concept": "EC2 Spot Instances",
        "explain": "Spot instances are spare EC2 capacity at up to 90% discount. AWS can reclaim them with a 2-minute warning. Checkpoint progress and drain gracefully on the warning.",
        "tip": "Detect the 2-min warning: GET /latest/meta-data/spot/instance-action"
      },
      "xp": 4
    },
    {
      "label": "Pulumi",
      "lines": [
        {
          "t": "p",
          "v": "$ pulumi up"
        },
        {
          "t": "e",
          "v": "error: resource already exists"
        },
        {
          "t": "m",
          "v": "Stack state conflict with live infra"
        },
        {
          "t": "m",
          "v": "aws:ec2/instance:Instance::web-server already registered"
        }
      ],
      "q": "pulumi up fails because a resource exists outside the stack. How do you fix it?",
      "choices": [
        {
          "t": "Delete the resource manually then re-run pulumi up",
          "c": false
        },
        {
          "t": "Run pulumi import to bring the resource into stack state",
          "c": true
        },
        {
          "t": "Run pulumi destroy and start over",
          "c": false
        }
      ],
      "ok": "pulumi import <type> <name> <cloud-id> adopts the existing resource into Pulumi state without recreating it.",
      "bad": "pulumi import is the safe fix. Never delete prod resources to satisfy a state file — use import instead.",
      "brief": {
        "concept": "Pulumi Stack State Conflicts",
        "explain": "Pulumi tracks infrastructure in a state file. If a resource was created outside Pulumi (manually in the console or by another tool), Pulumi does not know about it and tries to create it again — causing a conflict. pulumi import tells Pulumi to adopt the existing resource into its state without touching it.",
        "tip": "Use pulumi refresh to sync state with reality before running pulumi up on drifted infrastructure."
      },
      "xp": 3
    },
    {
      "label": "Karpenter",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get nodes"
        },
        {
          "t": "m",
          "v": "node/ip-10-0-1-42  NotReady  5m"
        },
        {
          "t": "e",
          "v": "Karpenter: node failed to join cluster"
        },
        {
          "t": "m",
          "v": "reason: NodeRegistrationChecks failed"
        }
      ],
      "q": "A Karpenter node is stuck NotReady. What is the most likely cause?",
      "choices": [
        {
          "t": "The AMI is missing the kubelet / containerd bootstrap scripts",
          "c": true
        },
        {
          "t": "Karpenter provisioner has no nodeSelector",
          "c": false
        },
        {
          "t": "The node has too many pods scheduled",
          "c": false
        }
      ],
      "ok": "Correct! Karpenter launches EC2 directly — if the AMI lacks the bootstrap userdata (kubelet, containerd, aws-node), the node never joins the cluster.",
      "bad": "The most common cause is a bad AMI or missing bootstrap userdata. Karpenter nodes must self-register via kubelet startup scripts.",
      "brief": {
        "concept": "Karpenter Node Bootstrap",
        "explain": "Karpenter provisions EC2 directly and supplies bootstrap userdata that installs kubelet and containerd. If the AMI is wrong or userdata missing, the instance starts but never joins the cluster.",
        "tip": "Use EKS-optimised AMIs. Check Karpenter logs: kubectl logs -n karpenter deploy/karpenter"
      },
      "xp": 3
    },
    {
      "label": "Terraform",
      "lines": [
        {
          "t": "p",
          "v": "$ terraform plan"
        },
        {
          "t": "w",
          "v": "Note: Objects have changed outside of Terraform"
        },
        {
          "t": "m",
          "v": "aws_security_group.app: resource drift detected"
        },
        {
          "t": "m",
          "v": "ingress rule added manually in console"
        }
      ],
      "q": "How should you handle Terraform resource drift in production?",
      "choices": [
        {
          "t": "Run terraform destroy and recreate everything",
          "c": false
        },
        {
          "t": "Use terraform refresh then import or reconcile the drift before applying",
          "c": true
        },
        {
          "t": "Ignore it — Terraform will fix it on next apply",
          "c": false
        }
      ],
      "ok": "Correct! terraform refresh syncs state with reality. Then reconcile: either import the manual change into code, or apply to revert it. Never leave drift unresolved.",
      "bad": "Drift must be reconciled. terraform refresh shows the real state. Then decide: codify the manual change or revert it with apply.",
      "brief": {
        "concept": "Terraform Resource Drift",
        "explain": "Drift = manual changes outside Terraform not reflected in code. terraform plan shows the diff. Options: import the change into code, or apply to revert it. Never leave drift unresolved.",
        "tip": "Enable drift detection in Terraform Cloud or use AWS Config."
      },
      "xp": 3
    },
    {
      "label": "Docker Build",
      "lines": [
        {
          "t": "p",
          "v": "$ docker build -t app ."
        },
        {
          "t": "m",
          "v": "Step 8/12: RUN npm install"
        },
        {
          "t": "m",
          "v": "Sending build context to Docker daemon 1.2GB"
        },
        {
          "t": "e",
          "v": "Build context is huge — slow and wasteful"
        }
      ],
      "q": "What is the best way to reduce Docker build context size?",
      "choices": [
        {
          "t": "Use a smaller base image like alpine",
          "c": false
        },
        {
          "t": "Add a .dockerignore file to exclude node_modules, .git, logs",
          "c": true
        },
        {
          "t": "Split the Dockerfile into two files",
          "c": false
        }
      ],
      "ok": "Correct! .dockerignore works like .gitignore — it stops node_modules, .git, dist, logs from being sent to the daemon. Smaller context = faster builds.",
      "bad": ".dockerignore is the fix. It excludes heavy dirs (node_modules, .git) from the build context sent to the Docker daemon.",
      "brief": {
        "concept": ".dockerignore and Build Context",
        "explain": "docker build sends the whole directory to the daemon. Without .dockerignore, node_modules and .git add gigabytes to the context unnecessarily.",
        "tip": "Always ignore node_modules, .git, dist, coverage, *.log."
      },
      "xp": 3
    }
  ],
  "6": [
    {
      "label": "Service Mesh",
      "lines": [
        {
          "t": "m",
          "v": "# Microservices: 12 services, all talking to each other"
        },
        {
          "t": "e",
          "v": "Problems: retries? timeouts? mTLS? tracing? — in every service"
        },
        {
          "t": "m",
          "v": "# With service mesh:"
        },
        {
          "t": "m",
          "v": "sidecar proxy handles all of the above — zero app code changes"
        }
      ],
      "q": "What is a service mesh and what problem does it solve?",
      "choices": [
        {
          "t": "A Kubernetes CNI plugin that replaces kube-proxy for faster networking",
          "c": false
        },
        {
          "t": "An infrastructure layer that handles service-to-service communication — retries, mTLS, tracing, and load balancing via sidecar proxies",
          "c": true
        },
        {
          "t": "A shared library that every service imports to get resilience features",
          "c": false
        }
      ],
      "ok": "A service mesh injects a sidecar proxy (Envoy/Linkerd2) into every pod. The proxy handles all network concerns — the app just makes plain HTTP calls.",
      "bad": "CNI handles pod networking at the kernel level. A shared library still requires code changes in every service. A mesh is infrastructure-level.",
      "brief": {
        "concept": "What is a Service Mesh",
        "explain": "A service mesh adds an infrastructure layer between your services. Each pod gets a sidecar proxy injected automatically. The proxy intercepts all inbound and outbound traffic and handles: mTLS encryption, retries, timeouts, circuit breaking, load balancing, and distributed tracing — without any application code changes. Popular options: Istio (powerful, complex) and Linkerd (lightweight, simple).",
        "tip": "Start with Linkerd if you want simplicity. Use Istio if you need advanced traffic management like canary routing and JWT auth policies."
      },
      "xp": 4
    },
    {
      "label": "Service Mesh",
      "lines": [
        {
          "t": "m",
          "v": "# Without service mesh:"
        },
        {
          "t": "m",
          "v": "app code: retry logic, timeout, circuit breaker, mTLS"
        },
        {
          "t": "e",
          "v": "3000 lines of boilerplate across 12 services"
        },
        {
          "t": "m",
          "v": "# With Istio/Linkerd:"
        },
        {
          "t": "m",
          "v": "all above handled by sidecar proxy — zero app code"
        }
      ],
      "q": "What is the main benefit of a service mesh over implementing resilience in app code?",
      "choices": [
        {
          "t": "Service mesh is faster because Envoy is written in C++ unlike app code",
          "c": false
        },
        {
          "t": "Moves cross-cutting concerns (retries, mTLS, observability) out of app code into the infrastructure layer",
          "c": true
        },
        {
          "t": "Service mesh eliminates the need for Kubernetes Services and Ingress",
          "c": false
        }
      ],
      "ok": "Service mesh handles retries, timeouts, circuit breaking, mTLS, and tracing at the sidecar level — no app code changes needed.",
      "bad": "Performance is a side benefit not the main reason. Service mesh does not replace K8s Services — it enhances service-to-service communication.",
      "brief": {
        "concept": "Service Mesh Benefits",
        "explain": "A service mesh moves resilience patterns (retries, circuit breaking, timeouts), security (mTLS), and observability (distributed tracing) from application code into a sidecar proxy. Each pod gets an Envoy/Linkerd2 proxy injected. Teams get these features for free across all services.",
        "tip": "Linkerd is lighter weight than Istio. Use Linkerd for simplicity, Istio for advanced traffic management."
      },
      "xp": 4
    },
    {
      "label": "Circuit Breaker",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get destinationrule api-dr -o yaml"
        },
        {
          "t": "m",
          "v": "trafficPolicy:"
        },
        {
          "t": "m",
          "v": "  outlierDetection:"
        },
        {
          "t": "m",
          "v": "    consecutive5xxErrors: 3"
        },
        {
          "t": "m",
          "v": "    interval: 10s"
        },
        {
          "t": "e",
          "v": "api-pod ejected from load balancer pool after 3 errors"
        }
      ],
      "q": "The pod was ejected from the pool. What does this Istio circuit breaker config do?",
      "choices": [
        {
          "t": "Restarts the pod after 3 consecutive 5xx errors",
          "c": false
        },
        {
          "t": "Ejects the pod from the load balancer for the interval duration after 3 consecutive 5xx responses",
          "c": true
        },
        {
          "t": "Scales down the deployment when error rate exceeds 3 errors per 10 seconds",
          "c": false
        }
      ],
      "ok": "Outlier detection ejects unhealthy endpoints from the pool temporarily. Requests stop going to the bad pod, giving it time to recover.",
      "bad": "Istio circuit breakers do not restart pods — that is Kubernetes. They only stop routing traffic to the pod via ejection.",
      "brief": {
        "concept": "Istio Circuit Breaking with Outlier Detection",
        "explain": "Istio outlier detection ejects endpoints that return too many errors from the load balancer pool. After the ejection interval, the endpoint is given another chance. This prevents a single bad pod from degrading the whole service.",
        "tip": "Set baseEjectionTime and maxEjectionPercent to control how long and how many pods can be ejected simultaneously."
      },
      "xp": 4
    },
    {
      "label": "Argo Rollouts",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl argo rollouts get rollout api-rollout"
        },
        {
          "t": "m",
          "v": "Status: Paused"
        },
        {
          "t": "m",
          "v": "Canary weight: 20%  stable: 80%"
        },
        {
          "t": "e",
          "v": "Analysis run: error-rate > 5% — paused for review"
        }
      ],
      "q": "ArgoCD Rollouts paused a canary at 20% due to high error rate. Correct action?",
      "choices": [
        {
          "t": "kubectl argo rollouts promote api-rollout to push to 100%",
          "c": false
        },
        {
          "t": "kubectl argo rollouts abort api-rollout to roll back to stable",
          "c": true
        },
        {
          "t": "kubectl argo rollouts retry api-rollout to restart the analysis",
          "c": false
        }
      ],
      "ok": "abort rolls back to the stable version immediately. promote would push broken code to 100% of traffic.",
      "bad": "Never promote when analysis shows errors. abort is the safe action — it rolls back to stable. retry just re-runs the failing analysis.",
      "brief": {
        "concept": "ArgoCD Rollouts Canary and Analysis",
        "explain": "ArgoCD Rollouts extends Kubernetes Deployments with canary and blue-green strategies. An AnalysisRun monitors metrics during rollout. If the analysis fails, the rollout pauses. abort rolls back to stable. promote advances to the next step.",
        "tip": "Use kubectl argo rollouts dashboard for a visual view. Set successCondition and failureCondition in your AnalysisTemplate."
      },
      "xp": 4
    },
    {
      "label": "ArgoCD",
      "lines": [
        {
          "t": "p",
          "v": "$ argocd app get myapp"
        },
        {
          "t": "e",
          "v": "Health: Degraded  Sync: OutOfSync"
        }
      ],
      "q": "ArgoCD shows OutOfSync. What does it mean?",
      "choices": [
        {
          "t": "A new commit was pushed but ArgoCD has not polled Git yet — sync manually",
          "c": false
        },
        {
          "t": "Live cluster state differs from what is in Git",
          "c": true
        },
        {
          "t": "ArgoCD detected a merge conflict in the target branch and paused sync",
          "c": false
        }
      ],
      "ok": "OutOfSync = cluster drifted from desired Git state. Run argocd app sync myapp to reconcile.",
      "bad": "OutOfSync = drift between Git (desired) and cluster (actual). Sync to fix.",
      "brief": {
        "concept": "ArgoCD Sync and Drift Detection",
        "explain": "ArgoCD compares desired state (Git) with actual state (cluster). OutOfSync = they diverged. argocd app sync reconciles by re-applying Git to the cluster.",
        "tip": "ArgoCD polls every 3 minutes. Trigger: argocd app sync <app>."
      },
      "xp": 3
    },
    {
      "label": "selfHeal",
      "lines": [
        {
          "t": "m",
          "v": "syncPolicy:"
        },
        {
          "t": "m",
          "v": "  automated:"
        },
        {
          "t": "m",
          "v": "    selfHeal: true"
        }
      ],
      "q": "What does selfHeal:true do in ArgoCD?",
      "choices": [
        {
          "t": "selfHeal retries failed sync operations until the cluster matches Git",
          "c": false
        },
        {
          "t": "Auto-reverts manual cluster changes back to Git state",
          "c": true
        },
        {
          "t": "selfHeal triggers a webhook back to Git when cluster state drifts",
          "c": false
        }
      ],
      "ok": "selfHeal watches the cluster and auto-reverts any manual kubectl changes to match Git.",
      "bad": "selfHeal enforces Git as source of truth by reverting manual cluster changes.",
      "brief": {
        "concept": "ArgoCD Self-Healing",
        "explain": "Without selfHeal, ArgoCD detects drift but doesn't fix it. With selfHeal:true, ArgoCD immediately reverts any manual cluster change back to Git state.",
        "tip": "Test selfHeal in staging first."
      },
      "xp": 3
    },
    {
      "label": "Image Updater",
      "lines": [
        {
          "t": "m",
          "v": "update-strategy: semver"
        },
        {
          "t": "m",
          "v": "allow-tags: \"^1.\""
        }
      ],
      "q": "What does the semver strategy do in ArgoCD Image Updater?",
      "choices": [
        {
          "t": "semver watches for any new tag in the registry and deploys immediately",
          "c": false
        },
        {
          "t": "Updates to newest image matching semver constraints and commits to Git",
          "c": true
        },
        {
          "t": "Use digest strategy instead to pin to an immutable SHA rather than tag",
          "c": false
        }
      ],
      "ok": "semver picks the highest matching tag, writes it to Git, and ArgoCD syncs it automatically.",
      "bad": "semver finds the highest matching version and writes it back to Git for GitOps-compliant updates.",
      "brief": {
        "concept": "ArgoCD Image Updater semver Strategy",
        "explain": "Image Updater watches a registry for new tags. The semver strategy finds the highest tag matching your constraint (e.g. ^1. = any 1.x.x) and writes it back to Git. ArgoCD then syncs the new image to the cluster automatically.",
        "tip": "Use digest strategy in production for maximum immutability — pins to the exact image SHA not a mutable tag."
      },
      "xp": 4
    },
    {
      "label": "App of Apps",
      "lines": [
        {
          "t": "m",
          "v": "# root app points to apps/ folder"
        },
        {
          "t": "m",
          "v": "source:"
        },
        {
          "t": "m",
          "v": "  path: apps/"
        }
      ],
      "q": "What is the App of Apps pattern in ArgoCD?",
      "choices": [
        {
          "t": "One app that contains all microservices in a monorepo",
          "c": false
        },
        {
          "t": "A root ArgoCD app that manages other ArgoCD apps declaratively",
          "c": true
        },
        {
          "t": "Multiple clusters synced to one repo",
          "c": false
        }
      ],
      "ok": "App of Apps: a root Application watches a folder of Application manifests, bootstrapping the whole cluster.",
      "bad": "App of Apps = root app deploys child apps. Self-managing cluster bootstrap via GitOps.",
      "brief": {
        "concept": "ArgoCD App of Apps Pattern",
        "explain": "A root Application points to a folder of Application manifests. When ArgoCD syncs the root, it creates all child apps. Adding a new app = adding a YAML file to Git.",
        "tip": "Deleting an app YAML from Git removes it from the cluster on next sync."
      },
      "xp": 4
    },
    {
      "label": "Sync Wave",
      "lines": [
        {
          "t": "m",
          "v": "annotations:"
        },
        {
          "t": "m",
          "v": "  argocd.argoproj.io/sync-wave: \"2\""
        },
        {
          "t": "e",
          "v": "db migration running before schema created"
        }
      ],
      "q": "What do sync waves control in ArgoCD?",
      "choices": [
        {
          "t": "Time delay between health checks during a progressive delivery sync",
          "c": false
        },
        {
          "t": "Ordering of resource deployment during a sync",
          "c": true
        },
        {
          "t": "Priority of an Application when multiple apps sync simultaneously",
          "c": false
        }
      ],
      "ok": "Sync waves define deployment order. Wave 0 first, then 1, 2 etc. Use for CRDs before CRs, DBs before apps.",
      "bad": "Sync waves order resource deployment. Lower wave = deploys first. Solves dependency ordering.",
      "brief": {
        "concept": "ArgoCD Sync Waves",
        "explain": "Sync waves define deployment order. Wave 0 first, then 1, etc. Deploy CRDs (wave 0) before Custom Resources (wave 1), or a database (wave 1) before the app (wave 2).",
        "tip": "Combine waves with sync hooks (PreSync, PostSync) for complex sequences."
      },
      "xp": 3
    },
    {
      "label": "Rollback",
      "lines": [
        {
          "t": "p",
          "v": "$ argocd app history myapp"
        },
        {
          "t": "m",
          "v": "ID  Date    STATUS"
        },
        {
          "t": "m",
          "v": "5   10:02   Healthy"
        },
        {
          "t": "e",
          "v": "6   10:15   Degraded (current)"
        }
      ],
      "q": "How do you roll back to a previous ArgoCD revision?",
      "choices": [
        {
          "t": "kubectl rollout undo deployment/myapp",
          "c": false
        },
        {
          "t": "argocd app rollback myapp 5",
          "c": true
        },
        {
          "t": "argocd app sync myapp --revision HEAD~1",
          "c": false
        }
      ],
      "ok": "argocd app rollback myapp <id> redeploys the specified history entry. Clean GitOps rollback.",
      "bad": "argocd app rollback <app> <id> is the correct command. It replays that history entry.",
      "brief": {
        "concept": "ArgoCD Rollback",
        "explain": "ArgoCD keeps a history of every sync. argocd app rollback <app> <id> redeploys the exact manifests from that history entry. Clean auditable rollback without touching Git.",
        "tip": "Check history first: argocd app history <app-name>."
      },
      "xp": 3
    },
    {
      "label": "ArgoCD",
      "lines": [
        {
          "t": "p",
          "v": "$ argocd app get myapp"
        },
        {
          "t": "e",
          "v": "Health: Degraded"
        },
        {
          "t": "e",
          "v": "Sync Status: OutOfSync"
        },
        {
          "t": "m",
          "v": "Reason: manifest differs from live state"
        }
      ],
      "q": "ArgoCD shows OutOfSync. What does this mean?",
      "choices": [
        {
          "t": "The Git repo is down",
          "c": false
        },
        {
          "t": "The live cluster state differs from what is in Git",
          "c": true
        },
        {
          "t": "ArgoCD lost its kubeconfig",
          "c": false
        }
      ],
      "ok": "Correct! OutOfSync means the cluster state has drifted from the desired state in Git. Run argocd app sync myapp to reconcile.",
      "bad": "OutOfSync = drift between Git (desired) and cluster (actual). Sync to bring them back in line.",
      "brief": {
        "concept": "ArgoCD Sync and Drift Detection",
        "explain": "ArgoCD compares desired state (Git) with actual state (cluster). OutOfSync = they diverged. argocd app sync re-applies Git to the cluster.",
        "tip": "ArgoCD polls Git every 3 minutes. Trigger immediate sync: argocd app sync <app>."
      },
      "xp": 3
    },
    {
      "label": "Image Updater",
      "lines": [
        {
          "t": "p",
          "v": "# annotation on ArgoCD app"
        },
        {
          "t": "m",
          "v": "argocd-image-updater.argoproj.io/image-list: myapp=registry/app"
        },
        {
          "t": "m",
          "v": "argocd-image-updater.argoproj.io/myapp.update-strategy: semver"
        },
        {
          "t": "m",
          "v": "argocd-image-updater.argoproj.io/myapp.allow-tags: \"^1\\.\""
        }
      ],
      "q": "What does the semver update strategy do in ArgoCD Image Updater?",
      "choices": [
        {
          "t": "Pulls the latest tag every 5 minutes regardless of version",
          "c": false
        },
        {
          "t": "Updates to the newest image matching semver constraints, then commits to Git",
          "c": true
        },
        {
          "t": "Pins the image to a specific digest",
          "c": false
        }
      ],
      "ok": "Correct! semver strategy picks the newest matching tag, writes it to Git (or the app spec), and ArgoCD syncs it automatically.",
      "bad": "semver strategy finds the highest version matching constraints and writes it back to Git for GitOps-compliant auto-updates.",
      "brief": {
        "concept": "ArgoCD Image Updater semver Strategy",
        "explain": "Image Updater watches a registry for new tags. semver finds the highest matching tag and writes it back to Git. ArgoCD syncs the new image automatically.",
        "tip": "Use digest strategy in production for maximum immutability."
      },
      "xp": 4
    }
  ],
  "7": [
    {
      "label": "OpenTelemetry",
      "lines": [
        {
          "t": "m",
          "v": "# otel-collector-config.yaml"
        },
        {
          "t": "m",
          "v": "receivers: otlp:"
        },
        {
          "t": "m",
          "v": "exporters: jaeger:, prometheus:, loki:"
        },
        {
          "t": "e",
          "v": "Traces missing in Jaeger — collector drops spans"
        }
      ],
      "q": "OpenTelemetry collector dropping spans. What is OpenTelemetry?",
      "choices": [
        {
          "t": "A Datadog-specific SDK for distributed tracing",
          "c": false
        },
        {
          "t": "A vendor-neutral observability framework — traces, metrics, logs via one standard API",
          "c": true
        },
        {
          "t": "A Prometheus extension for collecting traces alongside metrics",
          "c": false
        }
      ],
      "ok": "OpenTelemetry is a CNCF project providing a single standard for collecting traces, metrics, and logs across any vendor.",
      "bad": "OpenTelemetry is vendor-neutral — it exports to Jaeger, Zipkin, Datadog, Grafana Tempo, and any OTLP-compatible backend.",
      "brief": {
        "concept": "OpenTelemetry (OTel)",
        "explain": "OpenTelemetry is a CNCF observability framework providing APIs, SDKs, and a Collector. Instrument once, export anywhere. The Collector receives OTLP data and exports to multiple backends simultaneously — Jaeger for traces, Prometheus for metrics, Loki for logs.",
        "tip": "Use the OTel Collector as a sidecar or DaemonSet. Check collector logs for pipeline errors causing dropped spans."
      },
      "xp": 3
    },
    {
      "label": "Alertmanager",
      "lines": [
        {
          "t": "p",
          "v": "$ amtool alert query"
        },
        {
          "t": "m",
          "v": "3 alerts firing: HighMemory, HighCPU, PodRestart"
        },
        {
          "t": "m",
          "v": "All 3 started within 30 seconds"
        },
        {
          "t": "e",
          "v": "Slack: 47 notifications received in 1 minute"
        }
      ],
      "q": "Alert storm — 47 Slack messages in 1 minute. Which Alertmanager feature prevents this?",
      "choices": [
        {
          "t": "Alert inhibition — higher severity alerts suppress lower severity ones",
          "c": false
        },
        {
          "t": "group_wait and group_interval — groups related alerts and sends one notification",
          "c": true
        },
        {
          "t": "repeat_interval — delays repeat notifications for the same alert",
          "c": false
        }
      ],
      "ok": "Alertmanager grouping batches alerts by labels into one notification. group_wait delays the first send to collect more alerts in the same group.",
      "bad": "repeat_interval controls re-notification for already-firing alerts, not alert storms. Grouping is what prevents the initial storm.",
      "brief": {
        "concept": "Alertmanager Alert Grouping",
        "explain": "Alertmanager groups alerts by configured labels (e.g. alertname, namespace). group_wait (30s) delays the first notification to collect related alerts. group_interval (5m) controls follow-up sends. One notification instead of 47.",
        "tip": "Set group_by: [alertname, namespace] in routes. Use inhibit_rules to suppress child alerts when a parent fires."
      },
      "xp": 3
    },
    {
      "label": "Datadog",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get pods -n datadog"
        },
        {
          "t": "e",
          "v": "datadog-agent-xk2p9  CrashLoopBackOff"
        },
        {
          "t": "m",
          "v": "Error: API key not valid"
        },
        {
          "t": "m",
          "v": "Check DD_API_KEY environment variable"
        }
      ],
      "q": "The Datadog agent crashes with invalid API key. Where should the key be stored?",
      "choices": [
        {
          "t": "Hardcoded in the DaemonSet YAML",
          "c": false
        },
        {
          "t": "In a Kubernetes Secret referenced by the DaemonSet env",
          "c": true
        },
        {
          "t": "In a ConfigMap with base64 encoding",
          "c": false
        }
      ],
      "ok": "API keys are secrets. Store in a K8s Secret and reference it via env.valueFrom.secretKeyRef in the DaemonSet.",
      "bad": "Never hardcode secrets in YAML. Store in a Kubernetes Secret and reference with secretKeyRef. ConfigMaps are not for secrets.",
      "brief": {
        "concept": "Datadog Agent API Key Management",
        "explain": "The Datadog agent authenticates to the Datadog backend using an API key. This must never be hardcoded in manifests or ConfigMaps. Store it in a Kubernetes Secret and reference it as an environment variable using valueFrom.secretKeyRef.",
        "tip": "helm install datadog datadog/datadog --set datadog.apiKey=<KEY> creates the Secret automatically."
      },
      "xp": 3
    },
    {
      "label": "DD Metrics",
      "lines": [
        {
          "t": "m",
          "v": "# Datadog APM trace"
        },
        {
          "t": "m",
          "v": "service: payment-api"
        },
        {
          "t": "m",
          "v": "p99 latency: 4200ms  errors: 2.3%"
        },
        {
          "t": "e",
          "v": "SLO breach: latency > 500ms threshold"
        }
      ],
      "q": "Datadog shows p99 latency spiking. What should you investigate first?",
      "choices": [
        {
          "t": "Restart all payment-api pods",
          "c": false
        },
        {
          "t": "Use Datadog APM flame graph to find the slowest span",
          "c": true
        },
        {
          "t": "Increase pod replicas to reduce load",
          "c": false
        }
      ],
      "ok": "The APM flame graph shows which span (DB query, external call, etc.) is consuming the most time. Fix the root cause, not the symptom.",
      "bad": "Restarting or scaling without knowing the cause is guessing. APM traces show exactly which operation is slow.",
      "brief": {
        "concept": "Datadog APM and Distributed Tracing",
        "explain": "Datadog APM collects distributed traces and breaks down request time into spans per service and operation. The flame graph shows you exactly which span is slow — a database query, an external API call, or internal processing. This is how you find bottlenecks without guessing.",
        "tip": "Filter by p99 latency and sort by duration to find the worst offenders. Check DB query spans first."
      },
      "xp": 3
    },
    {
      "label": "Grafana",
      "lines": [
        {
          "t": "m",
          "v": "rate(http_requests_total{status=~\"5..\"}[5m])"
        },
        {
          "t": "e",
          "v": "Result: 0.84 errors/sec — SLO breach"
        }
      ],
      "q": "What does rate(...[5m]) do in PromQL?",
      "choices": [
        {
          "t": "Returns the sum of all counter increments accumulated over 5 minutes",
          "c": false
        },
        {
          "t": "Calculates per-second rate of increase over 5 minutes",
          "c": true
        },
        {
          "t": "Smooths the counter by computing a moving average over 5-minute buckets",
          "c": false
        }
      ],
      "ok": "rate() gives per-second average rate over the range window. Essential for error rate SLO queries.",
      "bad": "rate() = per-second rate over the window. Use for counters like request counts, not gauges.",
      "brief": {
        "concept": "PromQL rate() on Counters",
        "explain": "Prometheus counters only go up. rate() converts a counter to a per-second average over a time window. rate(errors_total[5m]) = average errors per second over the last 5 minutes. Essential for error rate SLO queries.",
        "tip": "Use rate() not irate(). Use increase() when you need total events in a window not a rate."
      },
      "xp": 3
    },
    {
      "label": "Loki",
      "lines": [
        {
          "t": "m",
          "v": "{app=\"api\"} |= \"ERROR\" | json | latency > 2000"
        }
      ],
      "q": "What does this LogQL query do?",
      "choices": [
        {
          "t": "Counts all API logs from last hour",
          "c": false
        },
        {
          "t": "Filters API error logs where parsed latency > 2000ms",
          "c": true
        },
        {
          "t": "Alerts when average latency exceeds 2000ms",
          "c": false
        }
      ],
      "ok": "Streams app=api logs, filters ERROR, parses JSON fields, then filters latency > 2000.",
      "bad": "LogQL: label selector → line filter (|=) → parser (| json) → field filter (| latency > 2000).",
      "brief": {
        "concept": "LogQL Structured Log Queries",
        "explain": "LogQL pipeline: {app=\"api\"} selects the stream by label, |= \"ERROR\" filters for lines containing ERROR, | json parses JSON fields, | latency > 2000 filters on the parsed field. Each stage pipes into the next.",
        "tip": "Always start with a tight label selector — it is how Loki indexes. Without it you scan everything."
      },
      "xp": 3
    },
    {
      "label": "Traces",
      "lines": [
        {
          "t": "m",
          "v": "Total: 4.2s"
        },
        {
          "t": "e",
          "v": "Span: db.query  3.8s (90%)"
        },
        {
          "t": "m",
          "v": "Span: redis.get  0.1s"
        },
        {
          "t": "m",
          "v": "Span: http.call  0.3s"
        }
      ],
      "q": "What does this trace tell you?",
      "choices": [
        {
          "t": "Redis is the bottleneck",
          "c": false
        },
        {
          "t": "Database query is the bottleneck — optimise query or add index",
          "c": true
        },
        {
          "t": "External HTTP call is too slow",
          "c": false
        }
      ],
      "ok": "db.query takes 3.8s of 4.2s total. Classic N+1 or missing index. Traces pinpoint bottlenecks.",
      "bad": "3.8s out of 4.2s is in db.query. Always look at the widest span first.",
      "brief": {
        "concept": "Distributed Tracing and Spans",
        "explain": "A trace follows one request across services. Each service records a span with name, start time, and duration. The waterfall view shows all spans on a timeline. The widest span is always the bottleneck.",
        "tip": "Instrument with OpenTelemetry (OTLP). Works with Jaeger, Tempo, Zipkin, and all cloud providers."
      },
      "xp": 4
    },
    {
      "label": "Alert Rule",
      "lines": [
        {
          "t": "m",
          "v": "- alert: HighErrorRate"
        },
        {
          "t": "m",
          "v": "  expr: rate(errors[5m]) > 0.1"
        },
        {
          "t": "m",
          "v": "  for: 5m"
        }
      ],
      "q": "What does \"for: 5m\" mean in a Prometheus alert?",
      "choices": [
        {
          "t": "Alert is suppressed for 5 minutes after initially triggering",
          "c": false
        },
        {
          "t": "Condition must hold true for 5 continuous minutes before firing",
          "c": true
        },
        {
          "t": "Alertmanager groups alerts with the same labels within a 5-minute window",
          "c": false
        }
      ],
      "ok": "\"for: 5m\" is the pending period — prevents noisy false alarms from brief spikes.",
      "bad": "\"for: 5m\" means the threshold must be exceeded continuously for 5min before alerting.",
      "brief": {
        "concept": "Prometheus Alert Rules and Pending Period",
        "explain": "A Prometheus alert rule fires when an expression is true. The for field is a pending period — the condition must stay true for that duration before firing. Prevents noisy false alarms.",
        "tip": "Alert on symptoms (high error rate, slow latency) not causes (high CPU)."
      },
      "xp": 3
    },
    {
      "label": "Cardinality",
      "lines": [
        {
          "t": "e",
          "v": "Prometheus OOM: too many time series"
        },
        {
          "t": "m",
          "v": "Label: user_id has 2.4M unique values"
        }
      ],
      "q": "What causes Prometheus high cardinality?",
      "choices": [
        {
          "t": "High scrape frequency creating too many samples per time series",
          "c": false
        },
        {
          "t": "Labels with high unique value counts like user_id or request_id",
          "c": true
        },
        {
          "t": "Using histogram_quantile with too many buckets per metric",
          "c": false
        }
      ],
      "ok": "High cardinality = labels with millions of unique values. Each unique combo = a new time series.",
      "bad": "Cardinality = unique label combinations. user_id or request_id labels cause exponential series growth.",
      "brief": {
        "concept": "Prometheus Cardinality",
        "explain": "Each unique label value combination is a separate time series. A user_id label with 1M users = 1M time series per metric — will OOM Prometheus. Use low-cardinality labels.",
        "tip": "Use histogram_quantile() for latency instead of tracking per-user metrics."
      },
      "xp": 4
    },
    {
      "label": "SLI/SLO",
      "lines": [
        {
          "t": "m",
          "v": "SLI: availability = successful_requests / total"
        },
        {
          "t": "m",
          "v": "SLO: availability >= 99.9%"
        },
        {
          "t": "e",
          "v": "Current: 99.6% — SLO breached"
        }
      ],
      "q": "What is an error budget?",
      "choices": [
        {
          "t": "The percentage of errors acceptable within a single deploy window",
          "c": false
        },
        {
          "t": "The allowed amount of unreliability before the SLO is breached",
          "c": true
        },
        {
          "t": "Remaining on-call capacity before the team enters an SLO freeze",
          "c": false
        }
      ],
      "ok": "Error budget = 100% - SLO. At 99.9% SLO you have 0.1% of time to be unreliable. Spent = freeze releases.",
      "bad": "Error budget is the gap between 100% and the SLO target. When exhausted, freeze feature work.",
      "brief": {
        "concept": "SLIs, SLOs, and Error Budgets",
        "explain": "SLI = what you measure. SLO = your target (99.9%). Error budget = allowed unreliability = 100% - SLO. When exhausted, stop shipping features and fix reliability.",
        "tip": "Error budgets align product and engineering on when to ship vs stabilise."
      },
      "xp": 4
    },
    {
      "label": "Traces",
      "lines": [
        {
          "t": "p",
          "v": "# Jaeger trace for POST /checkout"
        },
        {
          "t": "m",
          "v": "Total duration: 4.2s"
        },
        {
          "t": "e",
          "v": "Span: db.query  3.8s  (90% of total)"
        },
        {
          "t": "m",
          "v": "Span: redis.get  0.1s"
        },
        {
          "t": "m",
          "v": "Span: http.call  0.3s"
        }
      ],
      "q": "What does this distributed trace tell you?",
      "choices": [
        {
          "t": "The Redis cache is the bottleneck",
          "c": false
        },
        {
          "t": "The database query is the bottleneck — optimise the query or add an index",
          "c": true
        },
        {
          "t": "The external HTTP call is too slow",
          "c": false
        }
      ],
      "ok": "Correct! The db.query span takes 3.8s out of 4.2s total. This is a classic N+1 or missing index problem. Traces pinpoint exactly where time is spent.",
      "bad": "3.8s out of 4.2s is in db.query. Distributed traces make bottlenecks obvious — always look at the widest span.",
      "brief": {
        "concept": "Distributed Tracing and Spans",
        "explain": "A trace follows one request across services. Each service records a span with name, start time, duration. The widest span is always the bottleneck.",
        "tip": "Instrument with OpenTelemetry (OTLP). Works with Jaeger, Tempo, Zipkin."
      },
      "xp": 4
    }
  ],
  "8": [
    {
      "label": "Replication Lag",
      "lines": [
        {
          "t": "p",
          "v": "$ psql -h replica -c \"SELECT now() - pg_last_xact_replay_timestamp()\""
        },
        {
          "t": "m",
          "v": "?column?"
        },
        {
          "t": "m",
          "v": "00:04:32"
        },
        {
          "t": "e",
          "v": "App reads stale data — replica 4.5 minutes behind primary"
        }
      ],
      "q": "Postgres replica is 4.5 minutes behind. What causes replication lag?",
      "choices": [
        {
          "t": "The replica has too many read queries slowing down WAL replay",
          "c": false
        },
        {
          "t": "WAL sender on primary is throttled, replica I/O cannot keep up, or long-running queries on replica blocking apply",
          "c": true
        },
        {
          "t": "Replication lag over 60 seconds always indicates network packet loss between primary and replica",
          "c": false
        }
      ],
      "ok": "Replication lag has multiple causes: replica I/O bottleneck, long queries blocking apply, network congestion, or primary generating WAL faster than replica can apply.",
      "bad": "Heavy reads on replica do slow replay but are not the only cause. Network packet loss causes disconnection not lag. Multiple causes need investigation.",
      "brief": {
        "concept": "PostgreSQL Replication Lag",
        "explain": "Replication lag occurs when the replica cannot apply WAL as fast as the primary generates it. Common causes: replica disk I/O bottleneck, long-running queries blocking hot standby, network bandwidth, or primary under heavy write load.",
        "tip": "Monitor pg_stat_replication on primary. Set max_standby_streaming_delay and max_standby_archive_delay to control query cancellation on replica."
      },
      "xp": 3
    },
    {
      "label": "Postgres",
      "lines": [
        {
          "t": "p",
          "v": "EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id=42"
        },
        {
          "t": "e",
          "v": "Seq Scan  Execution Time: 2840ms"
        }
      ],
      "q": "How do you fix this slow Postgres query?",
      "choices": [
        {
          "t": "Add more RAM",
          "c": false
        },
        {
          "t": "CREATE INDEX idx_orders_user_id ON orders(user_id)",
          "c": true
        },
        {
          "t": "VACUUM ANALYZE",
          "c": false
        }
      ],
      "ok": "Seq Scan = no index. CREATE INDEX on user_id turns this into a fast index scan.",
      "bad": "Seq Scan = no index exists. CREATE INDEX on user_id. Use EXPLAIN ANALYZE to diagnose.",
      "brief": {
        "concept": "PostgreSQL EXPLAIN ANALYZE and Index Scans",
        "explain": "EXPLAIN ANALYZE shows the real execution plan. Seq Scan = reads every row — catastrophic on large tables. Index Scan = uses a B-tree index to jump directly to matching rows. CREATE INDEX on the WHERE column converts Seq Scan to Index Scan.",
        "tip": "Run EXPLAIN ANALYZE on every important query before deploying to production."
      },
      "xp": 3
    },
    {
      "label": "Redis",
      "lines": [
        {
          "t": "m",
          "v": "used_memory: 14.82G / maxmemory: 16G"
        },
        {
          "t": "e",
          "v": "evicted_keys: 284721"
        },
        {
          "t": "m",
          "v": "maxmemory-policy: allkeys-lru"
        }
      ],
      "q": "What does allkeys-lru eviction policy mean?",
      "choices": [
        {
          "t": "Evicts keys with the shortest remaining TTL to free space first",
          "c": false
        },
        {
          "t": "Evicts least recently used keys across all keys when memory is full",
          "c": true
        },
        {
          "t": "Evicts the most recently used keys to keep older cold data in memory",
          "c": false
        }
      ],
      "ok": "allkeys-lru evicts the LRU key from the entire keyspace. Good for caches.",
      "bad": "allkeys-lru = evict LRU from ALL keys. volatile-lru only evicts keys with TTL set.",
      "brief": {
        "concept": "Redis Memory Eviction Policies",
        "explain": "When Redis hits maxmemory it must evict keys. allkeys-lru evicts the least recently used key from any key. volatile-lru only evicts keys with a TTL set. noeviction returns OOM errors — never use this for a cache.",
        "tip": "Monitor evicted_keys in redis-cli info stats. Growing eviction rate means you need more memory."
      },
      "xp": 3
    },
    {
      "label": "Migration",
      "lines": [
        {
          "t": "p",
          "v": "$ alembic upgrade head"
        },
        {
          "t": "e",
          "v": "ERROR: relation \"users\" already exists"
        }
      ],
      "q": "How do you fix a partially-run Alembic migration?",
      "choices": [
        {
          "t": "alembic downgrade -1 to undo the partial migration then re-run upgrade",
          "c": false
        },
        {
          "t": "alembic stamp <revision> then manually reconcile the schema",
          "c": true
        },
        {
          "t": "Delete the alembic_version row and re-run alembic upgrade head fresh",
          "c": false
        }
      ],
      "ok": "alembic stamp marks a revision complete without running it. Lets you reconcile partial state.",
      "bad": "alembic stamp <rev> marks the migration as applied. Manually reconcile, never drop prod data.",
      "brief": {
        "concept": "Database Migration State Management",
        "explain": "Alembic writes the applied revision to alembic_version. If a migration fails partway the version is never written. The next upgrade tries the same migration again and fails on already-existing objects. alembic stamp marks a revision applied without running SQL.",
        "tip": "Run migrations in a transaction where possible. Postgres supports transactional DDL."
      },
      "xp": 4
    },
    {
      "label": "Connection Pool",
      "lines": [
        {
          "t": "e",
          "v": "ERROR: too many connections (max: 100)"
        },
        {
          "t": "m",
          "v": "Active connections: 312"
        },
        {
          "t": "m",
          "v": "App instances: 8 x pool_size=40"
        }
      ],
      "q": "How do you fix connection pool exhaustion?",
      "choices": [
        {
          "t": "Tune pool_size based on (max_connections - superuser_reserved) / instances",
          "c": false
        },
        {
          "t": "Use PgBouncer or reduce pool_size per app instance",
          "c": true
        },
        {
          "t": "pg_cancel_backend() to cancel the query then add a statement_timeout",
          "c": false
        }
      ],
      "ok": "PgBouncer multiplexes connections. Alternatively reduce pool_size so 8 instances x pool fits within max_connections.",
      "bad": "8 instances x 40 = 320 > 100 max. Use PgBouncer to pool, or reduce per-instance pool_size.",
      "brief": {
        "concept": "Database Connection Pooling with PgBouncer",
        "explain": "Each Postgres connection uses ~5-10MB RAM. Many app instances each holding pools hits max_connections. PgBouncer multiplexes many app connections to far fewer database connections.",
        "tip": "Use pool_mode=transaction in PgBouncer. Set pool_size so total stays under max_connections."
      },
      "xp": 4
    },
    {
      "label": "N+1 Query",
      "lines": [
        {
          "t": "p",
          "v": "for user in users:"
        },
        {
          "t": "p",
          "v": "    orders = db.query(Order).filter_by(user_id=user.id)"
        },
        {
          "t": "e",
          "v": "1001 queries for 1000 users"
        }
      ],
      "q": "How do you fix the N+1 query problem?",
      "choices": [
        {
          "t": "Add an index on user_id to make each individual query faster instead",
          "c": false
        },
        {
          "t": "Use eager loading — JOIN or joinedload to fetch all data in one query",
          "c": true
        },
        {
          "t": "Use select_related in Django or includes in Rails to batch the queries",
          "c": false
        }
      ],
      "ok": "Eager loading with JOIN fetches all users and their orders in one query. ORM: joinedload or selectinload.",
      "bad": "N+1 = 1 query for list + N for each item. Fix with eager loading (JOIN) in one query.",
      "brief": {
        "concept": "The N+1 Query Problem",
        "explain": "N+1 = fetch N items then one query per item. 1000 users = 1001 queries. Fix with eager loading: a single JOIN. In SQLAlchemy: joinedload(). In Django: select_related().",
        "tip": "Use query logging in dev to spot N+1."
      },
      "xp": 4
    },
    {
      "label": "Redis TTL",
      "lines": [
        {
          "t": "p",
          "v": "$ redis-cli ttl session:abc123"
        },
        {
          "t": "m",
          "v": "(integer) -1"
        },
        {
          "t": "e",
          "v": "Sessions never expire — memory grows forever"
        }
      ],
      "q": "What does TTL -1 mean and how do you fix it?",
      "choices": [
        {
          "t": "Key expired and was deleted",
          "c": false
        },
        {
          "t": "Key has no expiry set — use EXPIRE or set TTL on write",
          "c": true
        },
        {
          "t": "TTL is disabled on this Redis instance",
          "c": false
        }
      ],
      "ok": "TTL -1 = no expiry. Set with EXPIRE key seconds or use SET key value EX seconds on write.",
      "bad": "-1 means no TTL. Set expiry with EXPIRE or use the EX option in SET. Critical for session keys.",
      "brief": {
        "concept": "Redis Key Expiration",
        "explain": "TTL -1 = no expiry set. For sessions and caches this means memory grows without bound. Set expiry with EXPIRE key seconds, or use SET key value EX 3600.",
        "tip": "Audit: redis-cli --scan --pattern 'session:*' | xargs redis-cli ttl"
      },
      "xp": 3
    },
    {
      "label": "Migration",
      "lines": [
        {
          "t": "p",
          "v": "$ alembic upgrade head"
        },
        {
          "t": "e",
          "v": "ERROR: relation \"users\" already exists"
        },
        {
          "t": "m",
          "v": "Migration: add_users_table"
        },
        {
          "t": "m",
          "v": "revision: a1b2c3d4"
        }
      ],
      "q": "How do you fix a failed Alembic migration that already partially ran?",
      "choices": [
        {
          "t": "Delete the database and start over",
          "c": false
        },
        {
          "t": "Manually mark the revision as applied with alembic stamp, then fix the schema",
          "c": true
        },
        {
          "t": "Run alembic downgrade base and retry",
          "c": false
        }
      ],
      "ok": "Correct! alembic stamp <revision> marks a migration as applied without running it, letting you manually reconcile a partial state. Never drop prod data.",
      "bad": "alembic stamp marks a revision as complete in the alembic_version table. Use it to reconcile partial migrations without data loss.",
      "brief": {
        "concept": "Database Migration State Management",
        "explain": "Alembic writes the applied revision to alembic_version. If a migration fails partway the version is never written. alembic stamp <revision> sets the version without running SQL.",
        "tip": "Run migrations in a transaction. Postgres supports transactional DDL."
      },
      "xp": 4
    }
  ],
  "9": [
    {
      "label": "Runbook Auto",
      "lines": [
        {
          "t": "m",
          "v": "# On-call alert: 03:22 UTC"
        },
        {
          "t": "e",
          "v": "api-gateway latency p99: 8200ms (SLO: 500ms)"
        },
        {
          "t": "m",
          "v": "Runbook: Step 1 — check DB connections"
        },
        {
          "t": "m",
          "v": "Step 2 — check downstream services"
        },
        {
          "t": "m",
          "v": "Step 3 — check recent deploys"
        }
      ],
      "q": "Manual runbook takes 25 minutes at 3am. What should the team build?",
      "choices": [
        {
          "t": "A faster engineer who can execute the runbook in under 5 minutes",
          "c": false
        },
        {
          "t": "Automated runbook — scripts that execute diagnostic steps and self-heal common issues",
          "c": true
        },
        {
          "t": "A simplified 3-step runbook to reduce cognitive load during incidents",
          "c": false
        }
      ],
      "ok": "Automated runbooks execute diagnostic and remediation steps programmatically — reducing MTTR from 25 minutes to seconds for known issues.",
      "bad": "Simplifying runbooks helps but automation eliminates the human latency entirely for known failure patterns.",
      "brief": {
        "concept": "Automated Runbooks and Self-Healing",
        "explain": "Automated runbooks (via PagerDuty Runbook Automation, Ansible, or custom scripts) execute diagnostic and remediation steps automatically when alerts fire. For known failure patterns, MTTR drops from 20+ minutes to under 60 seconds.",
        "tip": "Start by automating the most common 3-5 incident types. Measure MTTR before and after."
      },
      "xp": 3
    },
    {
      "label": "Linux Disk",
      "lines": [
        {
          "t": "p",
          "v": "$ df -h"
        },
        {
          "t": "m",
          "v": "/dev/sda1  100G  99G  0  100% /"
        },
        {
          "t": "e",
          "v": "No space left on device"
        },
        {
          "t": "p",
          "v": "$ du -sh /* | sort -rh | head -5"
        },
        {
          "t": "m",
          "v": "45G /var/log"
        }
      ],
      "q": "Disk is 100% full. /var/log is using 45GB. Fastest safe fix?",
      "choices": [
        {
          "t": "logrotate --force /etc/logrotate.conf to compress and rotate all logs safely",
          "c": false
        },
        {
          "t": "truncate -s 0 /var/log/syslog && journalctl --vacuum-size=500M",
          "c": true
        },
        {
          "t": "find /var/log -mtime +7 -delete to remove log files older than 7 days",
          "c": false
        }
      ],
      "ok": "truncate keeps the file handle open (no restart needed) and journalctl vacuum clears old journal logs safely.",
      "bad": "rm -rf /var/log/* can break running processes that hold log file handles open. Truncate and vacuum are safer.",
      "brief": {
        "concept": "Linux Disk Full — Log Cleanup",
        "explain": "When a disk fills up, processes start failing with ENOSPC. /var/log is a common culprit. truncate -s 0 empties a log file without closing the file descriptor (safe for running processes). journalctl --vacuum-size=500M trims systemd journal to 500MB.",
        "tip": "Always check du -sh /* | sort -rh first to find what is using space. Common culprits: /var/log, /tmp, Docker image cache."
      },
      "xp": 7
    },
    {
      "label": "Linux CPU",
      "lines": [
        {
          "t": "p",
          "v": "$ top"
        },
        {
          "t": "m",
          "v": "load average: 18.2 18.5 17.9"
        },
        {
          "t": "m",
          "v": "PID 8821  nginx  99.8%cpu"
        },
        {
          "t": "e",
          "v": "Server barely responding"
        }
      ],
      "q": "A single process is pegging CPU at 99.8%. Immediate action?",
      "choices": [
        {
          "t": "kill -9 8821 for immediate termination when SIGTERM takes too long",
          "c": false
        },
        {
          "t": "kill -15 8821 for graceful shutdown, then investigate why",
          "c": true
        },
        {
          "t": "find /var/log -mtime +7 -delete to remove log files older than 7 days",
          "c": false
        }
      ],
      "ok": "kill -15 (SIGTERM) lets the process clean up. Only use kill -9 (SIGKILL) if SIGTERM does not work within ~10s.",
      "bad": "kill -9 is a last resort — it skips cleanup handlers. SIGTERM gives the process a chance to shut down gracefully.",
      "brief": {
        "concept": "Linux Process Signals",
        "explain": "kill -15 sends SIGTERM — a polite request to terminate. The process can catch this signal and clean up (flush buffers, close connections). kill -9 sends SIGKILL — immediate forced termination, no cleanup possible. Always try SIGTERM first.",
        "tip": "strace -p <PID> shows what a process is doing. perf top shows which functions are consuming CPU."
      },
      "xp": 7
    },
    {
      "label": "Linux OOM",
      "lines": [
        {
          "t": "p",
          "v": "$ dmesg | tail -20"
        },
        {
          "t": "e",
          "v": "Out of memory: Kill process 12043 (java) score 892"
        },
        {
          "t": "e",
          "v": "oom_killer: Killed process 12043 java"
        },
        {
          "t": "m",
          "v": "Total memory: 16GB  Free: 0MB"
        }
      ],
      "q": "The Linux OOM killer is killing your Java app. What is the proper fix?",
      "choices": [
        {
          "t": "Increase the pod memory limit to match the observed peak usage",
          "c": false
        },
        {
          "t": "Set -Xmx JVM heap limit and add memory to the server or pod limits",
          "c": true
        },
        {
          "t": "Use -XX:+ExitOnOutOfMemoryError so the JVM exits cleanly instead of being killed",
          "c": false
        }
      ],
      "ok": "Set -Xmx to cap JVM heap, then right-size the server or increase the pod memory limit. Disabling OOM killer causes kernel panics.",
      "bad": "Swap just delays OOM and causes severe performance degradation. Disabling OOM killer is dangerous. Fix the memory usage.",
      "brief": {
        "concept": "Linux OOM Killer",
        "explain": "When the Linux kernel runs out of memory it invokes the OOM killer, which scores processes and kills the highest scorer (usually the biggest memory consumer). The score is based on memory usage. The proper fix is to reduce memory usage (JVM heap cap) or add more memory — not to disable the killer.",
        "tip": "Check /proc/meminfo and use free -h to understand memory breakdown. The oom_score file shows each process score."
      },
      "xp": 3
    },
    {
      "label": "Linux Net",
      "lines": [
        {
          "t": "p",
          "v": "$ netstat -tlnp"
        },
        {
          "t": "m",
          "v": "tcp  0.0.0.0:8080  LISTEN  pid:4521/node"
        },
        {
          "t": "p",
          "v": "$ curl localhost:8080"
        },
        {
          "t": "e",
          "v": "Connection refused"
        },
        {
          "t": "m",
          "v": "Process 4521 died 30s ago"
        }
      ],
      "q": "Port 8080 shows LISTEN but curl is refused. Why?",
      "choices": [
        {
          "t": "The process is listening on 127.0.0.1 not 0.0.0.0 so it rejects remote connections",
          "c": false
        },
        {
          "t": "The process listening on 8080 died after netstat ran",
          "c": true
        },
        {
          "t": "The socket is in TIME_WAIT state from a previous connection and not yet released",
          "c": false
        }
      ],
      "ok": "netstat is a snapshot. The process died between the netstat and curl commands. Check: ps aux | grep 4521 and check logs.",
      "bad": "netstat captures state at one moment. Race condition: process died between commands. Always check if the PID still exists.",
      "brief": {
        "concept": "Linux Network Debugging Race Conditions",
        "explain": "netstat and ss show a snapshot of socket state at the moment they run. A process can die in the milliseconds between your netstat and your curl command. Always verify the process is still running with ps aux | grep <PID> before assuming the port issue is something else.",
        "tip": "Use ss -tlnp for faster output. Combine with watch -n1 ss -tlnp to see changes in real time."
      },
      "xp": 7
    },
    {
      "label": "PagerDuty",
      "lines": [
        {
          "t": "e",
          "v": "SEV-1: Checkout 100% error rate"
        },
        {
          "t": "m",
          "v": "Impact: ~4000 users"
        }
      ],
      "q": "FIRST action when paged for a SEV-1?",
      "choices": [
        {
          "t": "Find root cause before notifying — avoid speculation in the bridge",
          "c": false
        },
        {
          "t": "Acknowledge, assess blast radius, communicate to stakeholders",
          "c": true
        },
        {
          "t": "Roll back last deploy immediately — deployments cause most SEV-1s",
          "c": false
        }
      ],
      "ok": "Acknowledge fast, communicate early, then investigate. Stakeholders need status before root cause.",
      "bad": "Acknowledge, communicate blast radius, then investigate. Silence during outage is worse.",
      "brief": {
        "concept": "SEV-1 Incident Response Protocol",
        "explain": "SEV-1 = customer-impacting outage. First: acknowledge (stops escalation noise), assess blast radius (how many users affected), communicate to stakeholders immediately — even before root cause. Silence during an outage makes everything worse.",
        "tip": "Open a #incident channel. Post updates every 15 minutes. Assign IC, Comms Lead, and investigators."
      },
      "xp": 4
    },
    {
      "label": "Runbook",
      "lines": [
        {
          "t": "e",
          "v": "checkout-api  OOMKilled x12"
        },
        {
          "t": "m",
          "v": "Memory: 512Mi / limit: 256Mi"
        }
      ],
      "q": "Immediate mitigation for a pod that keeps OOMKilling?",
      "choices": [
        {
          "t": "kubectl rollout restart deployment to trigger a clean rolling restart",
          "c": false
        },
        {
          "t": "Increase memory limit in deployment and roll out",
          "c": true
        },
        {
          "t": "kubectl delete pod to force a restart while fixing the root memory leak",
          "c": false
        }
      ],
      "ok": "Increase resources.limits.memory and kubectl apply. Then investigate the memory leak.",
      "bad": "Increase memory limit, apply, let it restart. Restarting without fixing limits just repeats the crash.",
      "brief": {
        "concept": "Kubernetes Pod OOMKill Recovery",
        "explain": "The Linux kernel OOM killer terminates the process when it exceeds resources.limits.memory. Kubernetes restarts it — leading to CrashLoopBackOff. Raise the memory limit to stop the loop then investigate the leak.",
        "tip": "Set requests = expected usage, limits = max safe usage. Monitor: kubectl top pod."
      },
      "xp": 4
    },
    {
      "label": "Post-Mortem",
      "lines": [
        {
          "t": "m",
          "v": "Post-Mortem Template"
        },
        {
          "t": "e",
          "v": "Action Items: ???"
        }
      ],
      "q": "Main purpose of a blameless post-mortem?",
      "choices": [
        {
          "t": "Assign ownership of each action item to a specific team member",
          "c": false
        },
        {
          "t": "Understand system failures and build action items to prevent recurrence",
          "c": true
        },
        {
          "t": "Create a timeline for the SLA report and customer communication",
          "c": false
        }
      ],
      "ok": "Blameless post-mortems focus on systems and processes. Goal is learning, not blame.",
      "bad": "Post-mortems fix systems, not blame engineers. Blame creates fear; blameless creates safety.",
      "brief": {
        "concept": "Blameless Post-Mortems",
        "explain": "Blameless post-mortems investigate system failures not human failures. Engineers who fear blame hide information causing recurring incidents. Output: timeline, root cause via 5 Whys, and action items to fix the system.",
        "tip": "5 Whys: site down → DB full → logs not rotated → no rotation job → no process. Fix: add the process."
      },
      "xp": 4
    },
    {
      "label": "Status Page",
      "lines": [
        {
          "t": "w",
          "v": "Incident: API degraded"
        },
        {
          "t": "e",
          "v": "No status page update in 45 minutes"
        },
        {
          "t": "m",
          "v": "Customer tickets: 312 and rising"
        }
      ],
      "q": "What is the correct status page communication cadence during an incident?",
      "choices": [
        {
          "t": "Update only when you have confirmed root cause to avoid speculation",
          "c": false
        },
        {
          "t": "Update every 15-30 minutes even without resolution, acknowledge impact",
          "c": true
        },
        {
          "t": "Post one acknowledgement then update only after the fix is deployed",
          "c": false
        }
      ],
      "ok": "Regular updates every 15-30min show customers you are aware and working on it. Reduces ticket volume.",
      "bad": "Update every 15-30min regardless of progress. Acknowledging impact reduces customer frustration.",
      "brief": {
        "concept": "Incident Communication and Status Pages",
        "explain": "Regular updates every 15-30 minutes reduce support tickets dramatically and show customers you are aware. Always acknowledge impact before you know the cause.",
        "tip": "Use a hosted status page so it stays up even when your infrastructure is down."
      },
      "xp": 3
    },
    {
      "label": "Runbook 2",
      "lines": [
        {
          "t": "e",
          "v": "Database CPU: 100% for 8 minutes"
        },
        {
          "t": "m",
          "v": "Top query: full table scan on events table"
        },
        {
          "t": "m",
          "v": "Table size: 800M rows"
        }
      ],
      "q": "Fastest way to mitigate a full table scan killing the database?",
      "choices": [
        {
          "t": "pg_cancel_backend() to cancel the query then add a statement_timeout",
          "c": false
        },
        {
          "t": "Kill the query, then CREATE INDEX CONCURRENTLY to fix it",
          "c": true
        },
        {
          "t": "Enable auto_explain to log slow queries and find similar scans",
          "c": false
        }
      ],
      "ok": "Kill the offending query immediately to release CPU. Then CREATE INDEX CONCURRENTLY (non-blocking) to fix the scan.",
      "bad": "Kill the query first to restore DB. Then CREATE INDEX CONCURRENTLY — it builds without locking the table.",
      "brief": {
        "concept": "Database CPU Incident Response",
        "explain": "A full table scan holds locks and consumes all CPU. Kill the offending query immediately with pg_cancel_backend(). Then CREATE INDEX CONCURRENTLY builds the index without locking the table.",
        "tip": "Set statement_timeout in Postgres to automatically kill queries that run too long."
      },
      "xp": 4
    },
    {
      "label": "On-Call",
      "lines": [
        {
          "t": "m",
          "v": "Alert: disk_usage > 90% on prod-db-01"
        },
        {
          "t": "m",
          "v": "Time: 03:15 UTC"
        },
        {
          "t": "e",
          "v": "You are on-call"
        }
      ],
      "q": "Best first response to a disk usage alert at 3am?",
      "choices": [
        {
          "t": "Acknowledge the alert and check if it will auto-resolve before acting",
          "c": false
        },
        {
          "t": "Check what is filling disk, truncate logs or extend volume before it hits 100%",
          "c": true
        },
        {
          "t": "Page the database owner directly — they know the disk layout best",
          "c": false
        }
      ],
      "ok": "Check pg_wal, logs, and table bloat. Truncate or archive before hitting 100% — that causes data loss.",
      "bad": "Investigate immediately. Check logs, WAL, and table bloat. Extend volume if needed before 100%.",
      "brief": {
        "concept": "On-Call Disk Triage",
        "explain": "Disk hitting 100% on Postgres means the DB stops accepting writes. At 90% you have time: check pg_wal, log files, table bloat, then truncate logs or extend volume.",
        "tip": "Set alerts at 80% and 90%. Never wait for 100%."
      },
      "xp": 4
    },
    {
      "label": "PagerDuty",
      "lines": [
        {
          "t": "e",
          "v": "SEV-1: Checkout service 100% error rate"
        },
        {
          "t": "e",
          "v": "Triggered: 02:14 UTC"
        },
        {
          "t": "m",
          "v": "On-call: you"
        },
        {
          "t": "w",
          "v": "Customer impact: ~4000 users blocked"
        }
      ],
      "q": "What is the FIRST thing you do when paged for a SEV-1?",
      "choices": [
        {
          "t": "Find the root cause before doing anything else",
          "c": false
        },
        {
          "t": "Acknowledge, assess blast radius, and communicate to stakeholders immediately",
          "c": true
        },
        {
          "t": "Roll back the last deploy right away",
          "c": false
        }
      ],
      "ok": "Correct! In incident response: acknowledge fast, communicate early, then investigate. Stakeholders need status updates before you have root cause.",
      "bad": "Acknowledge first, then communicate blast radius to stakeholders. Root cause comes after — silence during an outage is worse than no answer.",
      "brief": {
        "concept": "SEV-1 Incident Response Protocol",
        "explain": "SEV-1 = customer-impacting outage. First: acknowledge (stops escalation), assess blast radius, communicate to stakeholders immediately — even before root cause.",
        "tip": "Open #incident channel. Post updates every 15 minutes. Assign IC, Comms Lead, investigators."
      },
      "xp": 4
    },
    {
      "label": "Runbook",
      "lines": [
        {
          "t": "p",
          "v": "$ kubectl get pods -n checkout"
        },
        {
          "t": "e",
          "v": "checkout-api-7d9f  OOMKilled  (x12)"
        },
        {
          "t": "p",
          "v": "$ kubectl top pod checkout-api-7d9f"
        },
        {
          "t": "m",
          "v": "CPU: 120m   Memory: 512Mi/256Mi limit"
        }
      ],
      "q": "The pod keeps OOMKilling. What is the correct immediate mitigation?",
      "choices": [
        {
          "t": "Restart the pod in a loop until it stabilises",
          "c": false
        },
        {
          "t": "Increase the memory limit in the deployment and roll out",
          "c": true
        },
        {
          "t": "Delete the namespace and redeploy from scratch",
          "c": false
        }
      ],
      "ok": "Correct! Increase the memory limit in the deployment spec and kubectl apply. The pod will restart with the new limit. Then investigate the memory leak.",
      "bad": "Increase resources.limits.memory in the deployment. kubectl apply rolls it out. Restarting without fixing limits just repeats the crash.",
      "brief": {
        "concept": "Kubernetes Pod OOMKill Recovery",
        "explain": "The Linux kernel OOM killer terminates the process when it exceeds resources.limits.memory. Kubernetes restarts it — CrashLoopBackOff. Raise the limit, then investigate the leak.",
        "tip": "Set requests = expected usage, limits = max safe. Monitor: kubectl top pod."
      },
      "xp": 4
    },
    {
      "label": "Post-Mortem",
      "lines": [
        {
          "t": "m",
          "v": "Post-Mortem Template"
        },
        {
          "t": "m",
          "v": "Timeline: ..."
        },
        {
          "t": "m",
          "v": "Root Cause: ..."
        },
        {
          "t": "e",
          "v": "Action Items: ???"
        },
        {
          "t": "m",
          "v": "Meeting in 30min"
        }
      ],
      "q": "What is the main purpose of a blameless post-mortem?",
      "choices": [
        {
          "t": "To identify which engineer caused the outage",
          "c": false
        },
        {
          "t": "To understand system failures and build action items to prevent recurrence",
          "c": true
        },
        {
          "t": "To document the outage for legal liability",
          "c": false
        }
      ],
      "ok": "Correct! Blameless post-mortems focus on systems and processes, not people. The goal is learning and prevention, not blame.",
      "bad": "Post-mortems are about fixing systems, not blaming engineers. Blame creates fear; blameless culture creates safety and better incident reports.",
      "brief": {
        "concept": "Blameless Post-Mortems",
        "explain": "Blameless post-mortems investigate system failures, not human failures. Engineers who fear blame hide information, causing recurring incidents. Output: timeline, 5 Whys root cause, system action items.",
        "tip": "5 Whys: site down → DB full → logs not rotated → no rotation job → no process. Fix: add the process."
      },
      "xp": 4
    }
  ],
  "10": [
    {
      "label": "Blast Radius",
      "lines": [
        {
          "t": "e",
          "v": "P0: complete platform outage"
        },
        {
          "t": "m",
          "v": "Services down: 47"
        },
        {
          "t": "m",
          "v": "Users impacted: 180,000"
        },
        {
          "t": "m",
          "v": "Revenue impact: $12,000/minute"
        },
        {
          "t": "m",
          "v": "Root cause: single config change deployed globally"
        }
      ],
      "q": "One config change took down 47 services. What deployment practice prevents this?",
      "choices": [
        {
          "t": "Deploy config changes only during business hours with engineers available",
          "c": false
        },
        {
          "t": "Progressive rollout — deploy to 1% of traffic/regions first, monitor, then expand",
          "c": true
        },
        {
          "t": "Require 2 engineer approval for all config changes",
          "c": false
        }
      ],
      "ok": "Progressive delivery limits blast radius — a bad change affects 1% of users instead of 100%. Monitor metrics at each stage before expanding.",
      "bad": "2-engineer approval prevents unauthorised changes but does not prevent a valid change from having bugs. Progressive rollout limits damage.",
      "brief": {
        "concept": "Blast Radius Reduction and Progressive Delivery",
        "explain": "Progressive delivery (canary, ring deployments) limits the impact of bad changes. Deploy to ring-0 (internal) → ring-1 (1% traffic) → ring-2 (10%) → ring-3 (100%). Monitor error rates at each ring. Automated rollback if metrics degrade.",
        "tip": "Use feature flags or ring-based deployment to control rollout percentage. Integrate with your observability stack to automate rollback decisions."
      },
      "xp": 4
    },
    {
      "label": "Incident Command",
      "lines": [
        {
          "t": "e",
          "v": "P0: payment processing down — 09:47 UTC"
        },
        {
          "t": "m",
          "v": "Slack #incident: 23 engineers typing simultaneously"
        },
        {
          "t": "m",
          "v": "No clear owner, conflicting theories, no updates to status page"
        },
        {
          "t": "e",
          "v": "30 minutes in: still no mitigation"
        }
      ],
      "q": "Chaotic incident with 23 engineers and no progress. What structure is missing?",
      "choices": [
        {
          "t": "A dedicated incident management tool like PagerDuty or OpsGenie",
          "c": false
        },
        {
          "t": "Incident Commander role — one person owns communication, delegates investigation, unblocks the team",
          "c": true
        },
        {
          "t": "A clearer escalation policy that pages senior engineers faster",
          "c": false
        }
      ],
      "ok": "Incident Commander (IC) brings order to chaos — they own the incident, delegate tasks, update stakeholders, and keep the team focused on mitigation not discussion.",
      "bad": "Tools help but a chaotic incident with the right tool is still chaotic. The missing piece is clear human ownership via the IC role.",
      "brief": {
        "concept": "Incident Command System (ICS)",
        "explain": "The Incident Commander owns the incident end-to-end: coordinates responders, drives communication, and makes decisions. IC does NOT do technical investigation — they delegate. Key roles: IC, Technical Lead, Comms Lead. Assign these in the first 2 minutes.",
        "tip": "First 2 minutes: assign IC, open bridge/channel, post initial status page update, delegate investigation."
      },
      "xp": 4
    },
    {
      "label": "Multi-Cloud",
      "lines": [
        {
          "t": "e",
          "v": "AWS us-east-1: degraded"
        },
        {
          "t": "e",
          "v": "GCP fallback: also degraded"
        }
      ],
      "q": "Safest immediate action in multi-region degradation?",
      "choices": [
        {
          "t": "Activate the runbook for multi-region failover and shift all traffic to GCP",
          "c": false
        },
        {
          "t": "Enable circuit breakers, shed non-critical traffic, page cloud vendor",
          "c": true
        },
        {
          "t": "Scale up the less degraded region and implement traffic weighting in Route53",
          "c": false
        }
      ],
      "ok": "Circuit breakers prevent cascade. Shed non-critical load. Vendor escalation finds root cause fastest.",
      "bad": "Enable circuit breakers first. Shedding non-critical load buys time. Restarting during degradation risks more.",
      "brief": {
        "concept": "Multi-Region Incident Response",
        "explain": "Circuit breakers stop requests to degrading services preventing cascades. Shedding non-critical traffic reduces load and buys investigation time. Restarting pods during active degradation often worsens things.",
        "tip": "Prepare multi-region failover runbooks and test them in game days before you need them."
      },
      "xp": 4
    },
    {
      "label": "SLO Breach",
      "lines": [
        {
          "t": "e",
          "v": "Error budget burned: 92% in 3 days"
        },
        {
          "t": "m",
          "v": "SLO: 99.9%  At current rate: exhausted in 6h"
        }
      ],
      "q": "Error budget nearly exhausted. What should the team do?",
      "choices": [
        {
          "t": "Negotiate with product to slow down releases while reliability improves",
          "c": false
        },
        {
          "t": "Freeze feature releases, focus all effort on reliability",
          "c": true
        },
        {
          "t": "Increase the SLO window from 30 days to 90 days to dilute the burned budget",
          "c": false
        }
      ],
      "ok": "Error budget exhaustion = release freeze. The budget enforces the reliability vs feature trade-off.",
      "bad": "Error budget gone = freeze deploys, fix reliability. Lowering SLO just hides the problem.",
      "brief": {
        "concept": "Error Budgets and Release Policy",
        "explain": "Error budget exhausted = system too unreliable. The policy: freeze feature releases and focus entirely on reliability until budget recovers. This is a pre-agreed trade-off between engineering and product.",
        "tip": "Write the error budget policy before you need it. Agree during calm not during an incident."
      },
      "xp": 4
    },
    {
      "label": "Chaos Eng",
      "lines": [
        {
          "t": "m",
          "v": "Chaos Monkey terminated i-0abc123"
        },
        {
          "t": "e",
          "v": "payment-processor → order-service 503 spike"
        },
        {
          "t": "e",
          "v": "order-service → notification-svc timeout loop"
        }
      ],
      "q": "Why did chaos engineering expose this cascade failure?",
      "choices": [
        {
          "t": "The payment service had no retry budget limit allowing cascade retries",
          "c": false
        },
        {
          "t": "Downstream services had no circuit breakers or retry limits",
          "c": true
        },
        {
          "t": "The network partition was too aggressive — start with smaller blast radius",
          "c": false
        }
      ],
      "ok": "Without circuit breakers, one failure cascades through all dependents. Chaos eng finds gaps safely.",
      "bad": "Circuit breakers and bulkheads prevent cascades. Without them one failure brings everything down.",
      "brief": {
        "concept": "Chaos Engineering and Circuit Breakers",
        "explain": "Chaos engineering deliberately injects failures to verify graceful handling. Systems without circuit breakers cascade — one failure brings down all dependents. Chaos finds these gaps safely before a real incident does.",
        "tip": "Start in staging. Define a kill switch before every experiment. Start small: one pod before one AZ."
      },
      "xp": 5
    },
    {
      "label": "Game Day",
      "lines": [
        {
          "t": "m",
          "v": "Game Day Scenario: primary database fails"
        },
        {
          "t": "m",
          "v": "RTO target: 5 minutes"
        },
        {
          "t": "e",
          "v": "Actual failover time: 23 minutes"
        }
      ],
      "q": "What should you do after a failed game day RTO target?",
      "choices": [
        {
          "t": "Update the SLA to reflect the actual measured 23-minute failover time",
          "c": false
        },
        {
          "t": "Document the gap, identify bottlenecks, automate the slow steps, re-run the game day",
          "c": true
        },
        {
          "t": "Add more on-call engineers to the rotation to reduce response time",
          "c": false
        }
      ],
      "ok": "Game days expose gaps between theory and reality. Document, automate the bottlenecks, re-run until RTO is met.",
      "bad": "Game days are practice. Automate the slow steps (DNS failover, health check propagation) and re-run.",
      "brief": {
        "concept": "Game Days and RTO Testing",
        "explain": "RTO = how long you can be down. Game days test whether runbooks actually achieve it. Failing the target is the point — reveals gaps. Document, automate bottlenecks, re-run.",
        "tip": "The bottleneck is almost always DNS propagation or health check intervals."
      },
      "xp": 4
    },
    {
      "label": "Toil",
      "lines": [
        {
          "t": "m",
          "v": "On-call runbook step 3:"
        },
        {
          "t": "m",
          "v": "  SSH to server, run cleanup.sh, restart service"
        },
        {
          "t": "m",
          "v": "  Repeat weekly"
        },
        {
          "t": "e",
          "v": "Engineer time: 4h/week on this task"
        }
      ],
      "q": "What should you do with repetitive manual operational work?",
      "choices": [
        {
          "t": "Document it better so new engineers can do it",
          "c": false
        },
        {
          "t": "Automate it — toil is tactical debt that compounds",
          "c": true
        },
        {
          "t": "Hire more engineers to share the load",
          "c": false
        }
      ],
      "ok": "Toil is manual, repetitive, automatable work. Google SRE mandates keeping toil below 50% of eng time.",
      "bad": "Automate toil. It compounds over time, burns out engineers, and adds no enduring value.",
      "brief": {
        "concept": "Eliminating Toil (Google SRE)",
        "explain": "Toil is manual, repetitive, automatable work that scales with traffic. Google SRE keeps toil below 50% of eng time. Automate runbooks, write operators, build self-service tooling.",
        "tip": "Track toil time explicitly. Growing week over week = compounding reliability debt."
      },
      "xp": 4
    },
    {
      "label": "Runbook Final",
      "lines": [
        {
          "t": "e",
          "v": "P0: entire platform unreachable"
        },
        {
          "t": "m",
          "v": "Load balancer: healthy"
        },
        {
          "t": "m",
          "v": "Pods: running"
        },
        {
          "t": "e",
          "v": "DNS: SERVFAIL for api.company.com"
        }
      ],
      "q": "Platform unreachable despite healthy infra. What do you check?",
      "choices": [
        {
          "t": "Check the load balancer access logs for upstream connection errors",
          "c": false
        },
        {
          "t": "DNS resolution — check NS records, TTL, and propagation",
          "c": true
        },
        {
          "t": "Verify TLS certificate validity — expired certs cause silent failures",
          "c": false
        }
      ],
      "ok": "If infra is healthy but nothing is reachable, DNS is almost always the culprit. Check NS, TTL, propagation.",
      "bad": "Healthy pods + failing DNS = DNS problem. Check NS records, recent changes, TTL and propagation.",
      "brief": {
        "concept": "DNS Troubleshooting",
        "explain": "If load balancers, pods, and services are healthy but traffic is not reaching the app, DNS is almost always the culprit. Check NS records, TTL changes, and propagation.",
        "tip": "Use dig +trace <domain> to see the full resolution path."
      },
      "xp": 5
    },
    {
      "label": "Multi-Cloud",
      "lines": [
        {
          "t": "e",
          "v": "AWS us-east-1: degraded"
        },
        {
          "t": "e",
          "v": "Fallback GCP us-central1: also degraded"
        },
        {
          "t": "m",
          "v": "Traffic: split 60/40 via Cloudflare"
        },
        {
          "t": "w",
          "v": "Both regions reporting elevated latency"
        }
      ],
      "q": "What is the safest immediate action in a multi-region degradation?",
      "choices": [
        {
          "t": "Shift 100% of traffic to the less degraded region",
          "c": false
        },
        {
          "t": "Enable circuit breakers, shed non-critical traffic, and page cloud vendor support",
          "c": true
        },
        {
          "t": "Restart all pods across both regions simultaneously",
          "c": false
        }
      ],
      "ok": "Correct! Circuit breakers prevent cascade failures. Shedding non-critical load buys time. Cloud vendor escalation opens the fastest path to root cause.",
      "bad": "Enable circuit breakers first to stop cascade. Shed non-critical traffic. Restarting everything at once during degradation risks making it worse.",
      "brief": {
        "concept": "Multi-Region Incident Response",
        "explain": "Circuit breakers stop requests to degrading services, preventing cascades. Shedding non-critical traffic reduces load. Restarting pods during degradation often worsens things.",
        "tip": "Prepare multi-region failover runbooks and test in game days."
      },
      "xp": 4
    },
    {
      "label": "SLO Breach",
      "lines": [
        {
          "t": "e",
          "v": "SLO Alert: availability dropped to 97.2%"
        },
        {
          "t": "m",
          "v": "SLO target: 99.9%  Error budget: 0.1%/month"
        },
        {
          "t": "e",
          "v": "Error budget burned: 92% in 3 days"
        },
        {
          "t": "w",
          "v": "At current rate: budget exhausted in 6 hours"
        }
      ],
      "q": "Error budget is nearly exhausted. What should the team do?",
      "choices": [
        {
          "t": "Continue shipping features — the SLO will reset next month",
          "c": false
        },
        {
          "t": "Freeze feature releases, focus all effort on reliability until budget recovers",
          "c": true
        },
        {
          "t": "Lower the SLO target to match current performance",
          "c": false
        }
      ],
      "ok": "Correct! Error budgets govern the release vs reliability balance. When budget is gone, you freeze deploys and fix reliability. Lowering the SLO is dishonest.",
      "bad": "Error budget exhaustion = release freeze. The budget exists to force this trade-off explicitly. Lowering SLOs just hides the problem.",
      "brief": {
        "concept": "Error Budgets and Release Policy",
        "explain": "Error budget exhausted = system too unreliable. Freeze feature releases, focus on reliability until budget recovers. This is a pre-agreed trade-off between engineering and product.",
        "tip": "Write the error budget policy before you need it."
      },
      "xp": 4
    }
  ]
};

