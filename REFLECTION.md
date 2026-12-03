## 1. Describe your process.

I spent quite a bit of time discussing the design before starting any development. One of the first things I had to figure out was whether I wanted to make an app or a game, and how the F1 elements could actually be useful rather than just being there for the visuals.

After that, I created a design doc, kept a log of the major design decisions, and divided the development into several milestones. The first milestone was mainly a grey-box version for me to test the entire experience. After playing with it, I wasn't particularly happy with the core loop, so I went back to the design and made some major changes before moving on to the art.

I also worked on the scoring system myself, particularly `sectorScore.ts`, which determines how the user's daily inputs contribute to their race performance.

The v2 core loop is now working and deployed on GitHub Pages, and I am continuing to work on the art and overall experience.

## 2. What AI tools and strategies did you use?

I used Claude in a browser chat mainly as a project manager. We worked on the design doc together, discussed different ideas, and generated tasks for other agents.

For development, I used both Codex CLI and Claude Code CLI through a multi-agent desktop tool, which allowed different agents to work in separate Git worktrees. I separated the development into two parts: technical development and art development.

For the art, I used a Blender skill that I developed to generate low-poly assets through Python scripts. The skill also helps check the dimensions, pivot points, and polygon counts of the assets. I used image generation tools to create reference images and establish the art direction.

I was responsible for the major design decisions, reviewing the results, and deciding what should be changed or kept.

## 3. Why did you make the choices above?

Part of the reason was the credit, I have more credit with codex. Another reason will be codex is better with procedual generation for models for the art asset.

Having a separate project manager also made it easier for me to keep track of the design and manage multiple agents without having to explain the entire project every time.

For the art, using Python scripts in Blender made it easier to generate, modify, and reproduce assets without storing large source files in Git.

I chose WebGL and data visualization for the course criteria because both are already important parts of the experience I wanted to create.

For the scoring system, I wanted to reward users for following their own plans rather than simply being more productive. For example, taking a planned break can receive the same score as having a great working session. I also wanted missing individual check-ins to remain neutral instead of automatically being treated as failures.

## 4. Where did AI get it wrong?

The biggest issue I had was actually with the first version of the design.

Technically, the agents built what I asked for, but after using it myself, I realized that some of the inputs didn't really mean anything. The user could select Push, Balanced, or Easy, but there wasn't much of an actual plan for them to follow. The stats page also displayed a lot of numbers that looked interesting but didn't necessarily tell the user anything useful.

This was partly an issue with my original design as well. I didn't realize how disconnected some of these features felt until I could actually play with them.

I eventually redesigned the core loop around the user's own weekly focus items, three sectors for each day, planned pit stops, and immediate visual feedback after each check-in.

For the art, I had a lot of trouble getting the image generation tools to understand the shape of an F1 sidepod. After several attempts, I ended up combining different reference images myself and providing more specific proportions.

## 5. What changed from your pre-113 approach?

Before 113, I would probably have started coding much earlier and figured out a lot of the design during development.

Now I spend much more time discussing the design, writing specs, breaking down tasks, and reviewing what the agents give me.

One thing I noticed during this project is that even when the code works exactly as intended, the experience itself might still not be what I wanted. Having agents build an early testing version allowed me to discover those problems much earlier.

I still think it is important to understand the actual implementation. For this project, I implemented the sector scoring function myself and used automated tests to check different scenarios.

I feel much more comfortable taking on a larger project now, especially one that involves both technical development and art.

## 6. What might you do with this project with more time?

I would like to continue developing this project even after the course.

The first thing I want to do is further develop the 3D world, including the F1 car, its DRS animation, team livery, garage, and the overall art direction.


Some other ideas I have are real-time local weather, a free-drive mode where users can race against their previous weeks, and an AI team radio that responds to their progress.

Eventually, I would like to turn it into a proper mobile app with accounts and data synchronization. I think it would also be interesting to explore whether historical check-in data could help users better understand or predict their energy levels throughout the week.

I don't necessarily want this to remain just a course project. I would like to see if it could eventually become something I would actually use in my daily life.