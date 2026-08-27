// Both processes share one container, so the heap ceilings below are set
// explicitly rather than left to V8's guess from the cgroup. Raise them
// together with the ECS task memory, never past it: api + worker + pm2 itself
// must fit inside the task limit or the kernel OOM killer replaces the clean
// V8 abort we currently get. max_memory_restart is a backstop that recycles a
// process before it can abort, so a leak degrades instead of crash looping.
module.exports = {
  apps: [
    {
      name: "api",
      script: "dist/apps/api/src/main.js",
      instances: 1,
      exec_mode: "fork",
      watch: false,
      node_args: "--max-old-space-size=768",
      max_memory_restart: "900M",
      // Remove the env section entirely - let Docker inject everything
    },
    {
      name: "worker",
      script: "dist/apps/worker/src/main.js",
      instances: 1,
      exec_mode: "fork",
      watch: false,
      node_args: "--max-old-space-size=512",
      max_memory_restart: "640M",
      // Remove the env section entirely - let Docker inject everything
    }
  ]
};
