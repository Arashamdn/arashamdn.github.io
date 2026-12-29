---
title: "Game of Life"
slug: game-of-life
year: "2019"
disciplines: [Research]
subtitle: "Computational Architecture Design III Coursework"
image: "assets/img/portfolio/gameoflife/top.jpg"
image_width: 850
image_height: 850
alt: "Game of Life study of modular housing patterns"
caption:
  subtitle: "Cellular automata and incremental housing"
  thumbnail: "assets/img/previews/game-of-life.webp"
details:
  Course: "Computational Architecture Design III, Master of Computational Architecture Design"
  Lecturer: "Dr. Ali Andaji"
  Location: "Abkouh, Mashhad, Iran"
---

This urban design study explored how an evolutionary algorithm could generate and evaluate housing layouts for the Abkouh district of Mashhad.

{% include project-image.html src="assets/img/portfolio/gameoflife/sketches.gif" alt="Animated sketches of housing blocks and their arrangement in plan" width=1080 height=1080 %}

We began by studying the existing urban fabric, paying particular attention to older areas where buildings had fallen into disrepair. This helped us define the design problem.

We then explored tools for simulating and analyzing urban patterns. As we developed alternative layouts, we also wrote the algorithms that generated them. This allowed us to reproduce a design and adapt it to different conditions.

{% include project-image.html src="assets/img/portfolio/gameoflife/theclass.jpg" alt="Physical models of modular housing blocks in the studio" width=1080 height=1080 %}

We evaluated the proposals with the simulation tools, revised them where necessary, and developed the selected layout into an architectural proposal.

Our approach to urban design was bottom-up. Residents’ needs and participation guided the design, and the simulations gave us a way to compare how different layouts could meet those needs.

One model we studied was John Conway’s Game of Life, a cellular automaton he devised in 1970. Each cell on an infinite two-dimensional grid is either alive or dead. Starting from an initial pattern, all cells update simultaneously at each step.

{% include project-image.html src="assets/img/portfolio/gameoflife/alg.jpg" alt="Flowcharts for the Game of Life algorithm" width=1080 height=1080 %}

A cell’s next state depends on its eight neighbors. A live cell survives if it has two or three live neighbors. Otherwise, it dies. A dead cell comes to life if it has exactly three live neighbors. These simple rules produce patterns that remain stable, repeat in cycles, or travel across the grid.

Researchers in physics, biology, and computer science use cellular automata to study how complex patterns emerge from simple local interactions. In our project, the grid provided a way to explore how individual housing units could form a neighborhood.

To keep construction costs down, we limited the algorithm to a set of prefabricated modules. Each home consists of interconnected blocks, so a small set of components can produce a variety of layouts.

{% include project-image.html src="assets/img/portfolio/gameoflife/render1.jpg" alt="Rendering of a neighborhood built from modular housing units" width=1048 height=501 %}

The system supports incremental housing. A family can start with a basic home and add modules as its needs and budget change. Spreading construction costs over time can make homeownership more accessible to families who cannot afford to build an entire house at once.

{% include project-image.html src="assets/img/portfolio/gameoflife/sheet1.jpg" alt="Abkouh district land use and precedents for incremental housing" width=1969 height=1378 %}

{% include project-image.html src="assets/img/portfolio/gameoflife/sheet2.jpg" alt="Maps, photographs, and analysis of the existing neighborhood" width=1969 height=1378 %}

{% include project-image.html src="assets/img/portfolio/gameoflife/sheet3.jpg" alt="Cellular automaton rules and diagrams of the modular housing system" width=1969 height=1378 %}

{% include project-image.html src="assets/img/portfolio/gameoflife/sheet4.jpg" alt="Housing modules, floor plans, and a view of the proposed neighborhood" width=1969 height=1378 %}
