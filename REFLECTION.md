## 1. Describe your process.

I spent quite a bit of time discussing the design before starting development. Initially, I wasn't sure whether I wanted to make an app or a game, or how I could make the F1 elements useful beyond just the visuals.

I then created a design doc and a decision log, and divided the development into several milestones. The first milestone was a grey-box version for me to test the experience. After playing with it, I wasn't particularly happy with how it felt, so I redesigned the core loop before moving on to the art.

I also worked on the scoring system myself, particularly `sectorScore.ts`, which determines how the user's daily inputs affect their race performance.

The v2 core loop is now working and deployed on GitHub Pages. I am currently working on the art and overall experience.

## 2. What AI tools and strategies did you use?

I used Claude in a browser chat as a project manager to discuss ideas, maintain the design doc, and generate tasks for other agents.

For development, I used Codex CLI and Claude Code CLI through a multi-agent desktop tool with separate Git worktrees. I divided the development into two parts: technical development and art.

For the art, I used a Blender skill that I developed to generate low-poly assets through Python scripts and check their dimensions, pivots, and polygon counts. I also used image generation tools to create reference images.

I made the major design decisions and reviewed the results throughout development.

## 3. Why did you make the choices above?

Part of the reason was that I have more credits with Codex. Another reason is that I found Codex better at procedural generation for 3D assets.

Having a separate project manager made it easier to manage multiple agents and keep track of the design. Using Python scripts in Blender also made the assets easier to modify and reproduce without storing large files in Git.

I chose WebGL and data visualization because both are already part of the experience I wanted to create.

For the scoring system, I wanted users to be rewarded for following their own plans rather than just being productive. A planned break can receive the same score as a great working session, and missing a check-in doesn't automatically count as a failure.

## 4. Where did AI get it wrong?

My biggest issue was with the first version of the design. The agents built what I asked for, but after playing with it, I realized that some of the inputs didn't really mean anything. Users could select Push, Balanced, or Easy without having much of an actual plan. The stats page also displayed numbers that weren't particularly useful.

This was partly a problem with my original design as well. I didn't notice these issues until I could actually play with it.

I redesigned the core loop around the user's weekly focus items, three sectors per day, planned pit stops, and immediate feedback.

For the art, I had trouble getting the image generation tools to understand the shape of an F1 sidepod. I eventually combined several reference images myself and provided more specific proportions.

## 5. What changed from your pre-113 approach?

Before 113, I would probably have started coding much earlier and figured out the design during development.

Now I spend more time on design, writing specs, managing agents, and reviewing their work. Having a working prototype early also helps me figure out whether I actually like the experience.

I still want to understand how things work technically. For example, I implemented the sector scoring function myself and used automated tests to check different scenarios.

I feel more comfortable working on larger projects now, especially projects that involve both technical development and art.

## 6. What might you do with this project with more time?

I want to continue developing this project after the course. For now, I want to focus on the art, particularly the F1 car, DRS animation, team livery, and garage.

Some other ideas I have are real-time local weather, a free-drive mode to race against previous weeks, and an AI team radio.

Eventually, I would like to make it into a mobile app with accounts and data synchronization. I also want to explore whether historical check-in data can help users predict their energy levels throughout the week.

I would like this to eventually become something I actually use in my daily life rather than just a course project.