<div align="center">

<p><a href="https://apps-for-ai-agents.github.io/awesome-app-mcp/"><img src="media/banner.svg" width="880" alt="Awesome App MCP: MCP servers that let Claude Code and other AI agents drive real apps"></a></p>

[![Awesome](https://awesome.re/badge-flat2.svg)](https://awesome.re)
[![Links](https://github.com/apps-for-ai-agents/awesome-app-mcp/actions/workflows/links.yml/badge.svg)](https://github.com/apps-for-ai-agents/awesome-app-mcp/actions/workflows/links.yml)
[![Entries](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fapps-for-ai-agents.github.io%2Fawesome-app-mcp%2Fentries.json&query=%24.count&label=entries&color=5ee7ff&style=flat)](https://apps-for-ai-agents.github.io/awesome-app-mcp/)
![Checked](https://img.shields.io/badge/last%20checked-23%20Dec%202026-ffbf47?style=flat)

**MCP servers and bridges that let Claude Code, Cursor, Codex and other AI agents drive real apps:<br>Blender, Figma, Unity, Godot, Ableton, DaVinci Resolve, KiCad, FreeCAD, Minecraft, Excel and more.**
<br>Every link was opened before it went in. Dead links are caught every week.

[**Search the list**](https://apps-for-ai-agents.github.io/awesome-app-mcp/) · [**Suggest an entry**](https://github.com/apps-for-ai-agents/awesome-app-mcp/issues/new?template=entry.yml) · [**Rules for entries**](CONTRIBUTING.md)

</div>

## What counts

Each entry gives an AI agent a real application to work in: it opens the app or its files, changes them with the app's own tools, and reads the result back. Most are [MCP](https://modelcontextprotocol.io) servers, often with an add-on or plugin inside the app; some are command-line tools, scripting bridges or apps built for agents to drive. **(official)** marks a server published by the app's own maker; everything else is a community project. In each section, official entries come first, then the most used. Every repository here had a commit in the last six months when it was checked.

Not here: connectors to SaaS data (Slack, Jira, GitHub), hosted image, music or video generation APIs, and agent frameworks. The wider MCP world is in [awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers).

## Contents

- [Design and 2D graphics](#design-and-2d-graphics): [Figma](#figma), [Penpot, Sketch, Framer, Webflow and other UI design tools](#penpot-sketch-framer-webflow-and-other-ui-design-tools), [Canva and Affinity](#canva-and-affinity), [Photoshop, Illustrator and InDesign](#photoshop-illustrator-and-indesign), [GIMP, Inkscape, Krita and Aseprite](#gimp-inkscape-krita-and-aseprite), [Whiteboards and diagrams](#whiteboards-and-diagrams), [Rive and Lottie](#rive-and-lottie), [ComfyUI](#comfyui)
- [3D](#3d): [Blender](#blender), [Maya, 3ds Max and Cinema 4D](#maya-3ds-max-and-cinema-4d), [Houdini and Substance 3D](#houdini-and-substance-3d), [Rhino and Grasshopper](#rhino-and-grasshopper), [SketchUp and Spline](#sketchup-and-spline), [Three.js and Gaussian splats](#threejs-and-gaussian-splats)
- [Game engines](#game-engines): [Unity](#unity), [Unreal Engine](#unreal-engine), [Godot](#godot), [Roblox Studio](#roblox-studio), [Bevy, Cocos, Defold, PlayCanvas and more](#bevy-cocos-defold-playcanvas-and-more)
- [Minecraft and voxel worlds](#minecraft-and-voxel-worlds)
- [Audio and music](#audio-and-music): [Ableton Live](#ableton-live), [REAPER, FL Studio, Logic Pro and other DAWs](#reaper-fl-studio-logic-pro-and-other-daws), [Max/MSP, SuperCollider and Strudel](#maxmsp-supercollider-and-strudel), [MuseScore and Audacity](#musescore-and-audacity)
- [Video, motion and streaming](#video-motion-and-streaming): [DaVinci Resolve](#davinci-resolve), [Premiere Pro and After Effects](#premiere-pro-and-after-effects), [Final Cut Pro](#final-cut-pro), [CapCut and JianYing](#capcut-and-jianying), [Kdenlive, Shotcut and OBS](#kdenlive-shotcut-and-obs), [TouchDesigner](#touchdesigner)
- [CAD, BIM and GIS](#cad-bim-and-gis): [FreeCAD](#freecad), [Fusion, AutoCAD, Revit and Inventor](#fusion-autocad-revit-and-inventor), [Onshape, SolidWorks, CATIA and Siemens NX](#onshape-solidworks-catia-and-siemens-nx), [OpenSCAD, build123d and CadQuery](#openscad-build123d-and-cadquery), [Archicad and Tekla](#archicad-and-tekla), [QGIS and ArcGIS Pro](#qgis-and-arcgis-pro)
- [Electronics](#electronics): [KiCad](#kicad), [Altium and EasyEDA](#altium-and-easyeda), [Circuit simulation and chip design](#circuit-simulation-and-chip-design)
- [Office and documents](#office-and-documents): [Word, Excel and PowerPoint](#word-excel-and-powerpoint), [Google Docs and LibreOffice](#google-docs-and-libreoffice), [Obsidian, Zotero and Anki](#obsidian-zotero-and-anki)
- [Browsers](#browsers)
- [Operating systems and any app](#operating-systems-and-any-app)
- [Other lists](#other-lists)

## Design and 2D graphics

### Figma

- [Figma MCP server](https://developers.figma.com/docs/figma-mcp-server/) (official) - Figma's own MCP server, remote or local from the desktop app: the agent reads design context, variables and components, writes frames, components and auto layout to the canvas, and turns frames into code.
- [Framelink MCP for Figma](https://github.com/GLips/Figma-Context-MCP) - An MCP server that pulls layout, styling and image data from Figma files through the Figma API and simplifies it, so coding agents can implement designs in any framework.
- [Talk to Figma MCP](https://github.com/grab/cursor-talk-to-figma-mcp) - An MCP server, WebSocket relay and Figma plugin: the agent reads the open Figma document and edits it, creating frames, text and shapes, setting auto layout, fills and annotations, and replacing text in bulk.
- [Figma Console MCP](https://github.com/southleft/figma-console-mcp) - An MCP server with a Figma Desktop Bridge plugin: the agent extracts and syncs variables and tokens, creates components and frames, audits design systems and accessibility, and builds FigJam boards and Slides decks.

### Penpot, Sketch, Framer, Webflow and other UI design tools

- [Penpot MCP server](https://github.com/penpot/penpot/tree/develop/mcp) (official) - Penpot's official MCP server and plugin: the agent queries, transforms and creates elements in an open Penpot design file by running code through the Penpot Plugin API; a hosted remote server also exists.
- [Sketch MCP Server](https://www.sketch.com/docs/mcp-server/) (official) - Sketch's built-in local MCP server in the Mac app: the agent reads and changes the open document, exports assets for handoff, audits the design system and builds new screens from existing components.
- [Framer MCP](https://www.framer.com/developers/mcp) (official) - Framer's hosted MCP server: the agent inspects a Framer project, creates pages and edits layouts across breakpoints with the project's own components, manages CMS collections and works on a branch for review.
- [Webflow MCP server](https://developers.webflow.com/mcp) (official) - Webflow's hosted MCP server: the agent builds and edits a site's elements, classes, components and variables, creates pages, manages CMS collections, assets and custom code, and reads site analytics.
- [Underpaint](https://github.com/apps-for-ai-agents/underpaint) - A Figma-style editor with an MCP server in one binary: the agent designs app and web screens as text, people edit them on the canvas, and they export to React and HTML.

### Canva and Affinity

- [Canva MCP](https://canva.dev/docs/mcp/) (official) - Canva's remote MCP server: the agent generates and edits designs, searches the design library, uploads assets, uses brand kits and templates, exports to PDF, PNG, PPTX or MP4, and adds comments.
- [Affinity MCP server](https://www.affinity.studio/help/ai-connector-setup) (official) - Affinity by Canva has a built-in local MCP server: Claude runs scripts in the open Affinity document for batch edits, layer renaming, resizing and export, and can save finished workflows to the Scripts panel.
- [Affiche](https://github.com/apps-for-ai-agents/affiche) - A Canva alternative for agents in one binary with an MCP server: the agent writes a short text file and gets posters, social posts, thumbnails and slides as PNG, print PDF and SVG, each one checked.

### Photoshop, Illustrator and InDesign

- [Illustrator (Beta) MCP server](https://helpx.adobe.com/illustrator/desktop/connect-with-other-apps-and-tools/about-using-ai-tools-with-illustrator.html) (official) - Illustrator (Beta) has a built-in MCP server: Claude Code, Cursor or Codex work on the active document with about 40 Illustrator tools, making translated versions, copies from a data file and export-ready assets.
- [Photoshop MCP](https://github.com/alisaitteke/photoshop-mcp) - An MCP server for Adobe Photoshop on macOS and Windows that drives the running app through ExtendScript and a UXP bridge plugin: 118 tools for documents, artboards, layers, text, adjustments and export.
- [Illustrator MCP Server](https://github.com/ie3jp/illustrator-mcp-server) - An MCP server for Adobe Illustrator on macOS and Windows: the agent reads document structure, creates and edits artwork from scratch, runs prepress and font checks, and exports assets.
- [adobe-indesign-mcp](https://github.com/nutriandrea/adobe-indesign-mcp) - An MCP server for Adobe InDesign with a UXP plugin, macOS JXA and Windows COM bridges: the agent creates and edits documents, pages, text frames, styles, shapes, images and swatches, then exports.

### GIMP, Inkscape, Krita and Aseprite

- [Aseprite MCP Tools](https://github.com/diivi/aseprite-mcp) - A Python MCP server that drives Aseprite through its Lua scripting: 145 tools to draw, manage layers, frames, palettes and tilemaps, animate sprites, check results and export.
- [GIMP MCP](https://github.com/gimp-mcp/gimp-mcp) - A GIMP 3 plug-in and MCP server: the agent edits the open image with about 80 commands for layers, selections, adjustments, filters, text and export, and takes snapshots to check each step.
- [Inkscape MCP](https://github.com/aravindev/inkscape_mcp) - An MCP server for Inkscape that works live with a running window over D-Bus or headless through the CLI: the agent draws and reshapes paths, applies effects, converts formats and restructures documents.
- [KritaPilot](https://github.com/jowinjohnchemban/kritapilot) - A Krita plugin and MCP server: the agent paints and edits in the open Krita document with 98 tools for brushes, layers, selections, filters and animation, checking its work with canvas snapshots.

### Whiteboards and diagrams

- [draw.io MCP Server](https://github.com/jgraph/drawio-mcp) (official) - The official draw.io MCP servers and agent plugins: the agent turns XML, CSV or Mermaid into editable draw.io diagrams, shown inline in chat or opened in the draw.io editor, with PNG, SVG and PDF export.
- [Excalidraw+ MCP](https://plus.excalidraw.com/docs/mcp) (official) - Excalidraw's hosted MCP server and official CLI: the agent builds editable Excalidraw+ scenes, diagrams from Mermaid or JSON, charts, tables and slides, checks layout, takes screenshots and answers comments.
- [Miro MCP Server](https://developers.miro.com/docs/miro-mcp) (official) - Miro's hosted MCP server: the agent creates boards, writes diagrams, tables, timelines and other items onto the canvas, reads and searches board content, and manages sharing.
- [tldraw MCP](https://github.com/tldraw/tldraw-mcp-directory) (official) - tldraw's hosted MCP server and agent plugins: the agent opens a tldraw.com board inside chat and draws on it live, or reads and edits the board open in your browser.
- [mcp_excalidraw](https://github.com/yctimlin/mcp_excalidraw) - An MCP server, CLI and agent skill with a live local Excalidraw canvas: the agent creates, edits and exports diagrams, converts Mermaid, and looks at screenshots of its own drawing.
- [Draw.io MCP server](https://github.com/lgazo/drawio-mcp-server) - An MCP server with a browser extension or built-in editor that controls a live draw.io diagram: the agent adds, inspects and edits shapes, edges, layers and pages, imports Mermaid and exports diagrams.

### Rive and Lottie

- [Rive MCP Integration](https://rive.app/docs/editor/ai/mcp) (official) - The Rive desktop editor's built-in MCP server: the agent creates artboards, shapes and layouts, edits state machines, keyframes and data binding, rigs bones, and manages Luau scripts in the open file.
- [Creator MCP](https://lottiefiles.com/creator-mcp) (official) - LottieFiles' hosted MCP server for Lottie Creator: the agent builds animation scenes with layers, keyframes and easing, previews frames, and exports Lottie, dotLottie, MP4 or GIF or opens them in Creator.

### ComfyUI

- [Comfy MCP](https://github.com/Comfy-Org/comfy-mcp) (official) - Comfy's official local MCP server built on comfy-cli: the agent runs and validates ComfyUI workflows, searches installed nodes, models and templates, watches jobs, and launches or restarts the server.
- [comfyui-mcp](https://github.com/artokun/comfyui-mcp) - An MCP server and ComfyUI sidebar agent: the agent builds and edits the live node graph, runs image, video and audio workflows, and installs models and custom nodes.

## 3D

### Blender

- [Blender MCP (Blender Lab)](https://projects.blender.org/lab/blender_mcp) (official) - Blender Lab's own MCP server and add-on: the agent runs Python in a live or background Blender, summarizes blend files, captures screenshots, renders previews and searches the bundled API docs and manual.
- [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) - An MCP server and Blender add-on, formerly blender-mcp: the agent runs Python in live Blender, builds scenes, imports Poly Haven, Sketchfab and Poly Pizza assets, and generates models through Tripo, Meshy, Hunyuan3D or Rodin.
- [rust-blender-mcp](https://github.com/EL4CTEO/rust-blender-mcp) - A Blender MCP server written in Rust with a Blender extension: typed tools for modeling, materials, UVs, baking, animation, rendering and export, run as undoable transactions with scene diffs and viewport images.
- [Baku](https://github.com/anomalyco/baku) - A headless Blender for agents, driven from a CLI or MCP server: the agent writes Psychoscript, the bpy API in JavaScript, inside a warm Blender daemon with snapshots, exact rollback and isolated render workers.

### Maya, 3ds Max and Cinema 4D

- [Maya MCP server (Tech Preview)](https://help.autodesk.com/cloudhelp/2027/ENU/Maya-MCP/files/GUID-02256A0B-00A7-4E7C-B62F-21C1FA1A4D2F.html) (official) - Autodesk's MCP server built into Maya 2027.3 as a tech preview: an external MCP client reads the open scene and, at the read-write level, proposes MEL or Python scripts that run after the user approves.
- [3ds Max MCP server (Tech Preview)](https://help.autodesk.com/cloudhelp/2027/ENU/3dsMax-MCP/files/GUID-D2B6DF5A-95EF-49DF-BDE1-ACB61212BE20.html) (official) - Autodesk's MCP server built into 3ds Max 2027.3 as a tech preview: external MCP clients read the scene, undo and redo, and propose MAXScript that runs after the user approves it.
- [Cinema 4D MCP Server](https://help.maxon.net/c4d/en-us/Content/html/MCP_Server_FAQ.html) (official) - Maxon's MCP server built into Cinema 4D 2026.4 and later: Claude, ChatGPT, Codex or other clients create objects, read and set parameters, run commands and optional Python, with each action in Undo history.
- [3dsmax-mcp](https://github.com/cl0nazepamm/3dsmax-mcp) - An MCP server and native plugin for 3ds Max: the agent writes Python against an mx API, introspects Max classes and third-party plugins like tyFlow, captures viewports and renders, one undo step per script.

### Houdini and Substance 3D

- [fxhoudinimcp](https://github.com/healkeiser/fxhoudinimcp) - An MCP server for SideFX Houdini that works through Houdini's Python API: the agent builds node networks, writes VEX, sets up Pyro, RBD, FLIP and Vellum sims, inspects USD stages, runs TOPs and renders.
- [Substance Painter MCP](https://github.com/elliezu/SubstancePainterMCP) - An MCP server for Adobe Substance 3D Painter over its remote scripting port: the agent inspects texture sets and layer stacks, builds fill and mask layers, applies smart materials, bakes and exports textures.

### Rhino and Grasshopper

- [RhinoAI (Rhino MCP Platform)](https://github.com/mcneel/RhinoAI) (official) - McNeel's Rhino MCP plugin and router: Claude, Codex, Copilot, Gemini CLI or local models list and create objects, run Rhino commands, Python or C#, capture viewports and build Grasshopper 1 and 2 definitions.
- [RhinoMCP](https://github.com/jingcheng-chen/rhinomcp) - A community MCP server and Rhino 8 plugin: the agent models and reads geometry, captures the viewport, wires Grasshopper components and sliders, and runs Rhino commands, RhinoScript Python or RhinoCommon C#.

### SketchUp and Spline

- [SketchUp Connector for Claude](https://help.sketchup.com/en/sketchup-claude-connector) (official) - Trimble's hosted MCP connector for SketchUp: Claude builds new models from shapes and curved surfaces, organizes groups and components, and returns a downloadable .skp file, but cannot edit existing files.
- [Spline MCP Server](https://docs.spline.design/generate/spline-mcp-server) (official) - Spline's MCP server, hosted or built into the Spline desktop app: agents create and edit Spline 3D scenes and Hana designs, generate 3D models and images, and leave an editable Spline file.
- [sketchup-mcp2](https://github.com/zinin/sketchup-mcp2) - An MCP server and SketchUp Ruby extension with token auth: the agent creates and transforms components, runs booleans, chamfers and fillets, sets materials, captures the viewport, exports files and can run Ruby.

### Three.js and Gaussian splats

- [SuperSplat](https://github.com/playcanvas/supersplat) (official) - PlayCanvas's browser Gaussian splat editor registers 32 WebMCP tools in the open tab: the agent selects, crops, transforms and recolors splats, sets camera keyframes, renders views and exports PLY, SOG or SPZ.
- [LichtFeld Studio](https://github.com/MrNeRF/LichtFeld-Studio) (official) - A Gaussian splatting app with a built-in MCP server: the agent loads datasets, starts and watches training, selects and edits Gaussians, drives menus and operators, renders views and exports scenes.
- [threejs-devtools-mcp](https://github.com/DmitriyGolub/threejs-devtools-mcp) - An MCP server that attaches to a running Three.js or React Three Fiber page: the agent inspects and edits objects, materials, shaders, textures, lights and animation live, and checks performance and memory.

## Game engines

### Unity

- [Unity CLI and Unity Pipeline](https://docs.unity.com/en-us/unity-cli/use-unity-cli) (official) - Unity's own CLI with the Pipeline package: the agent drives a running Editor through `unity command`, `unity eval` or the `unity mcp` server to compile, run tests, enter Play Mode and read the console.
- [MCP for Unity](https://github.com/CoplayDev/unity-mcp) - An MCP server and Unity Editor package: the agent creates scenes and GameObjects, edits C# scripts, manages assets, runs tests, profiles and builds, from Unity 2021.3 LTS to Unity 6.
- [AI Game Developer (Unity-MCP)](https://github.com/IvanMurzak/Unity-MCP) - A Unity plugin with MCP tools, generated skills and a CLI: the agent edits scenes, prefabs and assets, compiles C# with Roslyn, runs tests, takes screenshots and can work inside the built game.

### Unreal Engine

- [Unreal MCP](https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor) (official) - An MCP server built into Unreal Editor since 5.8 (experimental): agents spawn and edit actors, build Blueprints and widgets, author materials, Niagara, PCG and Sequencer content, profile and run automation tests.
- [EngineWire](https://github.com/ChiR24/Unreal_mcp) - An MCP server and Unreal Editor plugin for UE 5.0 to 5.9: the agent builds levels, Blueprints, UI, materials and effects in the running editor, finding editor actions by plain-word search.
- [UE-MCP](https://github.com/db-lyon/ue-mcp) - An MCP server and bridge plugin for Unreal 5.4 to 5.9: the agent edits levels, Blueprints, materials, Niagara, landscape, PCG and Sequencer, runs builds and PIE, and chains steps into reversible flows.

### Godot

- [Godot AI](https://github.com/hi-godot/godot-ai) - A Godot editor add-on with a Python MCP server: the agent builds scenes, edits scripts, connects signals and runs tests in the open Godot 4.7+ editor.
- [Godot MCP Native](https://github.com/yurineko73/Godot-MCP-Native) - A Godot plugin that runs the MCP server inside the editor with no Node.js: 158 tools for nodes, scenes, scripts, debugging and project settings, plus a gdmcp CLI for shell agents.
- [Ledge](https://github.com/apps-for-ai-agents/ledge) - Plays Godot 4 platformer scenes headless through an MCP server and CLI, and tells the agent why a level cannot be finished, such as a jump that is too high, in Godot pixels.

### Roblox Studio

- [Roblox Studio MCP server](https://create.roblox.com/docs/studio/mcp) (official) - An MCP server built into Roblox Studio: the agent explores the data model, reads and edits scripts, runs Luau, inserts assets and starts play tests in the open place.
- [Roblox Studio MCP](https://github.com/Chrrxs/robloxstudio-mcp) - An MCP server and Studio plugin for runtime work in Roblox: the agent runs Luau in live server and client contexts, drives solo and multiplayer play tests, captures screenshots, profiles and edits places.

### Bevy, Cocos, Defold, PlayCanvas and more

- [PlayCanvas Editor MCP Server](https://github.com/playcanvas/editor-mcp-server) (official) - PlayCanvas's own MCP server, connected from a button in the browser Editor: the agent creates and edits entities, scripts, assets, scenes and templates, launches the scene and screenshots the running app.
- [Automation Bridge Extension](https://github.com/defold/extension-automation-bridge) (official) - Defold's debug-only extension for driving a running game from an agent: scene and element queries, input with receipts, screenshots and video, used alongside the editor's own HTTP API.
- [Cocos MCP (cocos-mcp-server)](https://github.com/DaxianLee/cocos-mcp-server) - A Cocos Creator 3.8+ extension with an MCP server: the agent reads the scene hierarchy, builds UI, edits nodes, components, prefabs and animations, and checks results with snapshots.
- [bevy_brp_mcp](https://github.com/natepiano/bevy_brp) - An MCP server over the Bevy Remote Protocol: the agent launches Bevy apps, queries and mutates entities, components and resources, watches changes, and with bevy_brp_extras takes screenshots and sends keys.
- [RPG Maker MZ MCP Server](https://github.com/Redseb/rpgmaker-mz-mcp) - An MCP server for RPG Maker MZ projects: the agent writes actors, skills, items, enemies, maps, tiles and events straight into the project data, with a Claude Code plugin that adds authoring skills.
- [GameMaker MCP Server](https://github.com/yearningss/gamemaker-mcp) - An MCP server for GameMaker projects: the agent inspects and edits objects, rooms, sprites and GML in a .yyp project with guarded writes, runs static checks, and compiles or runs it through Igor.
- [Playset](https://github.com/apps-for-ai-agents/playset) - A small 3D game engine in one binary with an MCP server: the agent builds a game from ready blocks and prefabs, bots playtest it at three skill levels, and it exports as one HTML file.

## Minecraft and voxel worlds

- [MCreator](https://github.com/MCreator/MCreator) (official) - The Minecraft mod and add-on maker has a built-in MCP server since 2026.3: an agent edits mod elements, Blockly procedures and textures in the open workspace, builds the mod and runs the client.
- [Mindcraft](https://github.com/mindcraft-bots/mindcraft) - A Mineflayer bot framework where LLM agents play Minecraft Java: they chat, gather, craft and build in a world, with models from many APIs or a signed-in Claude Code CLI.
- [Minecraft Console Client](https://github.com/MCCTeam/Minecraft-Console-Client) - A lightweight Minecraft Java client whose built-in MCP Server chat bot lets an agent use a live session: read chat, path-find, dig and place blocks, use inventories and containers, and interact with entities.
- [Blockbench MCP](https://github.com/jasonjgardner/blockbench-mcp-plugin) - A Blockbench plugin that serves MCP from the desktop app, plus a headless .bbmodel server: the agent models, textures, rigs, animates and renders Minecraft-style and low-poly models.
- [MCP Fabric](https://github.com/denfry/mcpfabric) - A Fabric and NeoForge mod with an MCP server for Minecraft Java 1.21.1 to 26.3: the agent moves, mines, builds and fights, inspects blocks, entities and chat, takes screenshots and runs server commands.
- [Froxel](https://github.com/theromis/Froxel) - A Rust voxel editor that opens MagicaVoxel .vox files and has a built-in MCP server: the agent places voxels, fills shapes, sets palettes, adds bones and clips, exports glTF and path-traces previews.
- [minecraft-bedrock-education-mcp](https://github.com/Mming-Lab/minecraft-bedrock-education-mcp) - An MCP server for Minecraft Education and Bedrock: the game connects to it over WebSocket, the agent places whole builds in one call, and a behaviour-pack add-on reads the world back.
- [voxyard](https://github.com/apps-for-ai-agents/voxyard) - A voxel building world in one binary with an MCP server, not Minecraft itself: the agent builds from blocks and blueprints, and a check reports dark rooms, roof holes and doors nobody can reach.

## Audio and music

### Ableton Live

- [ableton-mcp](https://github.com/ahujasid/ableton-mcp) - An MCP server and Ableton Live Remote Script: the agent creates MIDI and audio tracks, writes clips and notes, loads instruments and effects from Live's browser, and controls playback in Session and Arrangement view.
- [LivePilot](https://github.com/dreamrec/LivePilot) - An MCP server with a Remote Script for Ableton Live 12: the agent edits notes, arrangements, instruments, effects and routing, and can capture audio to compare versions before keeping a change.

### REAPER, FL Studio, Logic Pro and other DAWs

- [FL Studio MCP Server](https://github.com/karl-andres/fl-studio-mcp) - An MCP server with an FL Studio MIDI controller script and Piano Roll script: the agent controls transport, writes melodies into the Piano Roll, adjusts the mix and automates plugin parameters.
- [Logic Pro MCP](https://github.com/MongLong0214/logic-pro-mcp) - A Swift MCP server for Logic Pro on macOS that works through Accessibility, Apple Events and virtual MIDI: the agent drives transport, tracks, mixer, MIDI, plug-ins and projects, and reads each change back.
- [reaper-mcp](https://github.com/bonfire-systems/reaper-mcp) - An MCP server that drives a running REAPER through the reapy distant API: the agent manages projects, tracks and templates, writes MIDI, adds FX, mixes, masters, renders and analyzes audio.
- [earful](https://github.com/apps-for-ai-agents/earful) - A small DAW with an MCP server: the agent writes a track as text; earful renders WAV and MIDI with sampled instruments, masters it and reports problems like a bar that does not add up.

### Max/MSP, SuperCollider and Strudel

- [live-coding-music-mcp](https://github.com/williamzujkowski/live-coding-music-mcp) - An MCP server that drives Strudel.cc in a real browser through Playwright: the agent writes and edits patterns, controls playback, captures and analyzes the audio, and keeps per-session history.
- [maxmsp-mcp](https://github.com/ersatzben/maxmsp-mcp) - An MCP server with a Max JavaScript bridge, extending the original MaxMSP-MCP-Server: the agent reads, explains and builds Max patches, creates and wires objects, navigates subpatchers and checks signal safety.
- [Claude Collider](https://github.com/jeremyruppel/claude-collider) - An MCP server that boots SuperCollider and runs code the agent writes in real time, with built-in synths, effects, a sampler and a tape format for recording songs across sessions.

### MuseScore and Audacity

- [MuseScore MCP Server](https://github.com/ghchen99/mcp-musescore) - An MCP server with a MuseScore 4 WebSocket plugin: the agent composes and edits notes and lyrics, reads large scores in chunks, adds repeats, builds drum charts and highlights passages.
- [AudacityMCP](https://github.com/xDarkzx/Audacity-MCP) - An MCP server that drives Audacity through its mod-script-pipe named pipe: the agent edits, cleans up and masters audio, applies effects and runs transcription and podcast pipelines locally.

## Video, motion and streaming

### DaVinci Resolve

- [DaVinci Resolve MCP Server](https://github.com/samuelgursky/davinci-resolve-mcp) - An MCP server over DaVinci Resolve's scripting API: the agent edits timelines, organizes the media pool, adds review markers, grades, sets up renders and works in Fusion and Fairlight.

### Premiere Pro and After Effects

- [MCP Bridge for Adobe Premiere Pro](https://github.com/hetpatel-11/Adobe_Premiere_Pro_MCP) - An MCP server with a CEP panel for Adobe Premiere Pro: the agent searches a large tool catalog to edit sequences, razor and arrange clips, add effects, captions and markers, mix audio and export.
- [mcp-aftereffects](https://github.com/kumoproductions/mcp-aftereffects) - An MCP server that runs scripts in a live After Effects on Windows and macOS: the agent inspects projects and comps, edits layers, keyframes, effects, masks, text and expressions, and renders preview frames.

### Final Cut Pro

- [SpliceKit](https://github.com/elliotttate/SpliceKit) - A dylib loaded into Final Cut Pro with an MCP server: the agent reads the timeline, blades, retimes, color-corrects, applies effects and renders through FCP's internal runtime, and can add tools as plugins.
- [fcp-mcp-server](https://github.com/DareDev256/fcp-mcp-server) - An MCP server that reads and writes Final Cut Pro FCPXML without a plugin: the agent exports the open project, cuts silences, adds markers and roles, lays in B-roll and writes the edit back.

### CapCut and JianYing

- [VectCutAPI](https://github.com/sun-guannan/VectCutAPI) - A local HTTP API and MCP server that builds CapCut and JianYing draft projects: the agent adds video, audio, images, text, subtitles, effects, stickers and keyframes, and saves an editable draft for the desktop editor.
- [capcut-cli](https://github.com/renezander030/capcut-cli) - A zero-dependency CLI built for LLM agents that edits CapCut and JianYing drafts on disk: subtitles, timing, speed, volume, templates and cutting long recordings into shorts, with every track left editable.

### Kdenlive, Shotcut and OBS

- [mcp-kdenlive](https://github.com/D-Ogi/mcp-kdenlive) - An MCP server that drives a running Kdenlive over D-Bus, using the author's patched Kdenlive build: the agent imports media, builds timelines, adds transitions, markers and effects, and renders.
- [agentic-obs](https://github.com/ironystock/agentic-obs) - An MCP server and CLI for OBS Studio over obs-websocket: the agent switches and creates scenes, reads the audio mixer, starts recording or streaming, and brings screenshots of the output into the chat.
- [Shotcut MCP](https://github.com/matrodrigs/shotcut-mcp) - An MCP server that creates, edits, validates, previews and renders Shotcut .mlt projects: the agent makes cuts, titles and transitions that stay editable when the project is opened in Shotcut.

### TouchDesigner

- [TDMCP](https://github.com/TouchDesigner/TDMCP) (official) - TouchDesigner's own MCP server component, in beta: dropped into a project, it lets the agent create and wire operators, set parameters, write DAT and GLSL code, read errors and capture operator output.
- [TouchDesigner MCP](https://github.com/8beeeaaat/touchdesigner-mcp) - An MCP server that talks to TouchDesigner through a WebServer DAT: the agent creates, edits and deletes nodes, queries project structure and node properties, and runs Python inside TouchDesigner.

## CAD, BIM and GIS

### FreeCAD

- [freecad-mcp](https://github.com/neka-nat/freecad-mcp) - An MCP server plus a FreeCAD add-on workbench: the agent creates and edits parts, inspects documents, runs Python inside FreeCAD and sets up FEM analyses from any MCP client.
- [FreeCAD Robust MCP Server](https://github.com/spkane/freecad-addon-robust-mcp-server) - An MCP server with a bridge workbench for FreeCAD, working in GUI or headless mode: the agent builds primitives and PartDesign features, runs booleans, exports models and writes and debugs macros.

### Fusion, AutoCAD, Revit and Inventor

- [Autodesk Fusion MCP Server](https://help.autodesk.com/cloudhelp/ENU/Fusion-MCP/files/FMCP-OVERVIEW.htm) (official) - Autodesk's own MCP server built into Fusion desktop and switched on in Preferences: the agent creates and edits CAD geometry, runs commands and inspects the open design over a local endpoint.
- [Revit Public MCP Server](https://help.autodesk.com/cloudhelp/ENU/ADSKMCP-RevitMcp/files/ADSKMCP_RevitMcp_revit_mcp_server_html.html) (official) - Autodesk's add-on for Revit 2027.2 and later, in technical preview: a local MCP server with read, write and experimental tool sets to query, analyze and modify the open model.
- [Autodesk Inventor MCP Server](https://help.autodesk.com/cloudhelp/ENU/ADSKMCP-InventorMcp/files/ADSKMCP_InventorMcp_autodesk_inventor_mcp_html.html) (official) - Autodesk's local MCP server shipped with the Assistant add-in for Inventor 2027.2: Claude, Cursor or other clients open documents, read and change parameters and properties, and run Python against the session.
- [autocad-mcp](https://github.com/puran-water/autocad-mcp) - An MCP server that drives AutoCAD LT 2024+ or full AutoCAD on Windows through AutoLISP, or writes DXF headlessly: the agent draws entities, layers, blocks, annotations and P&ID symbols.
- [multiCAD-mcp](https://github.com/AnCode666/multiCAD-mcp) - One MCP server for AutoCAD, ZWCAD, GstarCAD and BricsCAD on Windows through COM: the agent draws shapes, manages layers, blocks and block attributes, edits entities and handles drawing files.
- [rvt-mcp](https://github.com/bimwright/rvt-mcp) - A .NET MCP server and in-process add-in for Revit 2022–2027: the agent queries and edits BIM elements, builds views, sheets and schedules, exports IFC or DWG and runs C# inside Revit.

### Onshape, SolidWorks, CATIA and Siemens NX

- [Onshape Labs MCP Servers](https://www.onshape.com/en/features/mcp-servers) (official) - Onshape's own early-access MCP servers: with FeatureScript MCP the agent writes, runs and debugs FeatureScript custom features inside a Part Studio; a Metadata MCP is also available.
- [SolidWorks Automation Skill](https://github.com/wzyn20051216/solidworks-automation-skill) - An agent skill plus MCP toolkit for SolidWorks and AutoCAD on Windows: the agent builds native parts, assemblies and drawings through COM, exports PDFs and checks dimensions before delivery.
- [CAD Agent Hub](https://github.com/Cai-aa/CAD-Agent-Hub) - A set of Windows MCP servers and in-app bridges for CATIA V5, Siemens NX, SolidWorks, AutoCAD and EPLAN: the agent models parts and assemblies and makes native engineering drawings in the running application.
- [SolidworksMCP-python](https://github.com/andrewbartels1/SolidworksMCP-python) - A Python MCP server over the SolidWorks COM API: the agent builds parts, sketches, features, assemblies and drawings, and every tool is tagged stable, beta or experimental.

### OpenSCAD, build123d and CadQuery

- [agentcad](https://github.com/jdilla1277/agentcad) - A CLI and MCP server for code-CAD: the agent writes build123d or CadQuery scripts, and agentcad runs them, exports STEP and meshes, renders PNGs, reports geometric metrics and diffs versions.
- [build123d-mcp](https://github.com/pzfreo/build123d-mcp) - An MCP server for build123d code-CAD: the agent builds a model step by step, renders previews, measures geometry, fixes mistakes and exports STEP, STL, SVG or DXF.
- [openscad-mcp](https://github.com/RobertCoop/openscad-mcp) - An MCP server around the OpenSCAD renderer: the agent renders models at a stated scale, measures geometry, checks assemblies for interference and printability, and exports files for 3D printing.

### Archicad and Tekla

- [Public Archicad MCP Server](https://help.graphisoft.com/AC/30/INT/Topics/001_GettingHelp/AI_Assistant/ManageElementsMCP.html) (official) - Graphisoft's beta MCP server in Archicad 30 on the Collaborate and Max plans: Claude Desktop, Cursor and other local clients query and batch-edit elements of the live BIM model.
- [Archicad Tapir MCP Server](https://github.com/SzamosiMate/tapir-archicad-MCP) - An MCP server over the Tapir add-on and the Archicad JSON API: the agent inspects and filters elements, creates and edits model elements, works with views and layouts and runs Archicad commands.
- [Tekla MCP Server](https://github.com/teknovizier/tekla_mcp_server) - An MCP server for Tekla Structures: the agent selects and filters model objects, inserts components, reads and sets properties, runs modeling, view and drawing operations, and can run read-only.

### QGIS and ArcGIS Pro

- [QGIS MCP](https://github.com/nkarasiak/qgis-mcp) - A QGIS plugin plus MCP server: the agent manages layers, edits features, runs processing algorithms, styles layers, builds print layouts and atlases, and renders maps in QGIS Desktop.
- [ArcGIS Pro MCP](https://github.com/Knight60/ArcGIS-Pro-MCP) - An ArcGIS Pro add-in that hosts an MCP server inside Pro: the agent works on the open project's layers, attributes, symbology and layouts, runs any geoprocessing tool and executes arcpy.

## Electronics

### KiCad

- [KiCAD MCP Server](https://github.com/mixelpixx/KiCAD-MCP-Server) - An MCP server for KiCad 9 and 10: the agent sets up projects, edits schematics, places and routes PCBs, makes symbols and footprints, runs DRC and ERC and exports production files.
- [KiCad MCP Pro](https://github.com/oaslananka/kicad-mcp-pro) - An MCP server for KiCad schematic and PCB work: read-only review by default, with profiles for controlled edits, ERC/DRC and DFM checks, BOM analysis and manufacturing export.

### Altium and EasyEDA

- [EasyEDA API Skill](https://github.com/easyeda/easyeda-api-skill) (official) - EasyEDA's own agent skill with a WebSocket bridge and the Run API Gateway extension: Claude Code and other coding agents call the EasyEDA Pro API against the running desktop client.
- [Altium Designer MCP Server](https://www.altium.com/documentation/altium-developer-center/altium-designer/mcp) (official) - Altium's own MCP extension for Altium Designer: the agent reads components, nets and connectivity of the open design, runs ERC, manages comments, creates symbols and, experimentally, edits schematics.
- [easyeda-agent](https://github.com/zhoushoujianwork/easyeda-agent) - A CLI, agent skill and in-app connector for EasyEDA Pro: Claude Code or Codex picks parts, draws schematics, places and routes boards and reads the project back to verify each step.
- [eda-agent](https://github.com/salitronic/eda-agent) - An MCP server that drives a live Altium Designer session through a DelphiScript loop, with KiCad and EasyEDA Pro backends: the agent edits schematics, PCB layouts and libraries; marked experimental.

### Circuit simulation and chip design

- [virtuoso-bridge-lite](https://github.com/Arcadia-1/virtuoso-bridge-lite) - A bridge that lets agents drive Cadence Virtuoso and Spectre locally or over SSH through Python, SKILL, a CLI or MCP: it runs SKILL in the live session, edits schematics and layouts and runs simulations.
- [ltspice-mcp](https://github.com/Cognitohazard/ltspice-mcp) - An MCP server for LTspice and ngspice: the agent runs simulations, sweeps, corners and Monte Carlo, measures gain, phase margin and noise, and edits LTspice schematics, also in an open LTspice window.

## Office and documents

### Word, Excel and PowerPoint

- [excel-mcp-server](https://github.com/haris-musa/excel-mcp-server) - An MCP server that creates and edits .xlsx workbooks with openpyxl, no Excel install needed: the agent writes formulas and tables, builds charts, PivotTables and slicers, and applies formatting.
- [ExcelMcp](https://github.com/sbroenne/mcp-server-excel) - An MCP server and CLI that drive the real Excel application on Windows through COM: the agent refreshes Power Query, edits formulas, tables, PivotTables and charts, evaluates DAX and runs VBA.
- [word-mcp-live](https://github.com/ykarapazar/word-mcp-live) - An MCP server that edits documents open in Microsoft Word through COM on Windows and JXA on macOS: the agent formats text, adds tracked changes, comments and tables, with per-action undo.
- [ppt-mcp](https://github.com/ykuwai/ppt-mcp) - An MCP server that controls a running PowerPoint over COM on Windows and Apple Events on macOS: the agent builds slides, shapes, tables, charts, SmartArt and animations while changes appear live.

### Google Docs and LibreOffice

- [Google Workspace MCP servers](https://developers.google.com/workspace/guides/mcp-server-tools) (official) - Google's remote MCP servers for Docs, Sheets and Slides: the agent reads documents, spreadsheets and decks as structured data and edits them through batch updates, cell values, formulas and slide changes.
- [Nelson MCP](https://github.com/quazardous/nelson-mcp) - A LibreOffice extension that runs an MCP server inside the suite: the agent reads and edits the open Writer, Calc, Impress or Draw document, including styles, tables, charts, images and tracked changes.

### Obsidian, Zotero and Anki

- [Obsidian CLI](https://obsidian.md/help/cli) (official) - Obsidian's own command-line interface that talks to the running app: the agent opens, reads, creates and moves notes, searches the vault, queries Bases, runs any command and manages plugins and themes.
- [Zotero MCP](https://github.com/54yyyu/zotero-mcp) - An MCP server, CLI and Zotero plugin for a Zotero library: the agent searches by text or meaning, reads PDFs and annotations, places highlights, adds papers by DOI and manages collections and tags.
- [Local REST API with MCP](https://github.com/coddingtonbear/obsidian-local-rest-api) - An Obsidian plugin that serves a REST API and an MCP server from inside the app: the agent reads, writes and patches notes by heading or block, searches the vault and runs Obsidian commands.
- [Anki MCP Server](https://github.com/ankimcp/anki-mcp-server) - An MCP server, also shipped as an Anki add-on that runs inside Anki: the agent reviews due cards and rates them, creates notes and note types, imports media and drives the card editor.

## Browsers

- [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) (official) - Google's MCP server and CLI for a live Chrome: the agent navigates and clicks, reads console messages and network requests, takes screenshots and records performance traces with DevTools insights.
- [Playwright MCP](https://github.com/microsoft/playwright-mcp) (official) - Microsoft's MCP server for Playwright: the agent drives Chromium, Firefox or WebKit through accessibility snapshots instead of screenshots, clicking, typing, filling forms, managing tabs and saving pages.
- [Firefox MCP](https://github.com/mozilla/firefox-mcp) (official) - Mozilla's MCP server for Firefox over WebDriver BiDi: the agent browses pages, fills forms and runs multi-step flows, and inspects the console, network requests, debugger and profiler.
- [agent-browser](https://github.com/vercel-labs/agent-browser) - A Rust CLI from Vercel Labs that gives an agent a browser one command at a time: it snapshots the page as text with element refs, then clicks, types and reads by ref.
- [Browser MCP](https://github.com/BrowserMCP/mcp) - An MCP server and Chrome extension that let an agent use your own Chrome profile with its signed-in sites, in tabs of its own, driven by Playwright through the extension's debugger relay.

## Operating systems and any app

- [Cua Driver](https://github.com/trycua/cua) - An open-source CLI and MCP server that operates native apps and browsers on macOS, Windows and Linux in the background, without taking focus; the same tools run on Cua Cloud macOS machines.
- [agent-desktop](https://github.com/vercel-labs/agent-desktop) - A CLI from Vercel Labs that returns any desktop app's accessibility tree on macOS, Windows and Linux as JSON with element refs, so the agent clicks, types and verifies by ref without screenshots.
- [Windows-MCP](https://github.com/CursorTouch/Windows-MCP) - An MCP server for Windows 10 and 11 that reads the UI Automation tree: the agent launches apps, clicks, types, scrolls, takes screenshots and runs PowerShell, clipboard and registry actions.
- [Mobile MCP](https://github.com/mobile-next/mobile-mcp) - An MCP server for iOS and Android simulators, emulators and real devices: the agent launches apps, reads accessibility snapshots or screenshots, and taps, swipes and types inside native mobile apps.
- [Peekaboo](https://github.com/openclaw/Peekaboo) - A macOS CLI, menu-bar app and MCP server: the agent captures screens and windows, inspects the accessibility tree, and clicks, types, scrolls and uses menus in any Mac app.
- [computer-use-linux](https://github.com/agent-sh/computer-use-linux) - An MCP server, CLI and agent plugin for Linux desktops: the agent reads AT-SPI accessibility trees, takes screenshots, targets windows and sends Wayland or X11 input to any app.

## Other lists

- [awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers) - The large general list of MCP servers, for everything that is not an app: databases, SaaS, search, cloud and developer tools.
- [awesome-blender](https://github.com/agmmnn/awesome-blender) - Blender add-ons, assets and tutorials, with a section on MCP servers, agents and skills for Blender.
- [awesome-3d-skills](https://github.com/zhuyansen/awesome-3d-skills) - MCP servers and agent skills for Blender, Unity, Godot, Unreal, CAD and Three.js, with notes on which ones were tested end to end.
- [awesome-cad-agent](https://github.com/mlightcad/awesome-cad-agent) - CAD MCP servers and AI-native CAD apps, grouped by AutoCAD, FreeCAD, SolidWorks, Rhino, Onshape, KiCad and OpenSCAD.
- [awesome-ai-design](https://github.com/jangtrinh/awesome-ai-design) - AI design tools, design MCP servers and agent skills, from prompt-to-UI generators to agents working on a canvas.

## Licence

[CC0 1.0](LICENSE). The projects listed here have their own licences.
