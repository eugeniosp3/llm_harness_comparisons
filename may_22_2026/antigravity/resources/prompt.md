<setup>
Read the prompt.md: /Users/akula/dev/agent_side_by_side/resources/prompt.md
Begin work, create a diary.html, in which you will maintain the entire time in your root folder. This will need to be a succinct explanation in kanban STYLE, not exactly kanban, but simple, high level and summarizing all tasks you did with a title and a 3 sentence explanation of the work you did. 

Your work will be measured versus other model+coding harnesses to identify which is the best on different levels. 
</setup>


<business_problem>
We are making a web app that allows users to upload images and retrieve a video version of that 
Works similar to /Users/akula/dev/agent_side_by_side/resources/videomp_.mp4

This video was generated using Gemini Omni video maker and we were able to make it from 
/Users/akula/dev/agent_side_by_side/resources/source_image.jpeg

The idea is to allow users to generate these types of videos which they can use as backgrounds, content or assets in their apps or videos, from just an image upload. 

<business_problem>


<requirements>
The requirements for this project are:


1. Requires a landing page which uses the videomp_.mp4 as the wallpaper of the marketing landing page
As the user scrolls it triggers a frame advancement in the video. If the user scrolls back, the video reverses. 

The video will run from 0:00 -> 0:08.75 as that is where it fades to black- the remainder of the video is hallucination from the Omni model which created this video and should be kept out, but not trimmed off

The video should not have any audio 

Overlayed on this video should be a glassmorphic div which is blurred background so you can still see some of the background but not all of it 
It should be tasteful and display the background as well as allow accessible/legible text within the div it encloses
The idea is to add a hint of luxury / style to the page following apple's glass patterns in their most recent iOS

Create marketing material for the app including a pricing structure that is metered / pay per use with credits 

Lastly have a sign up form for a waitlist. The user will not be allowed to make an account as this is invite only



2. The next page we will call Studio
This is the work plane where the user will maintain everything 

The navigation within the studio will function as pages that are nested

[All Projects]
On this page the user will be allowed to make a new project, projects can contain multiple images they are turning into videos. This could be if the user runs a social media page, they'd like to make all of these images-to-videos for an automated content calendar. They should be able to delete projects also, as well as add descriptions and a title when creating as well as a Category field that allows max 30 characters and they need to select an icon from a preset of 20 icons that best represent this project. The coding agent should use taste to pick the 20 icons they would use for general purposes / categories. The description should not be more than 500 characters.

[Project Selected]
Once the project is selected it will navigate to the project specific page. In there will be all images the user has uploaded for this project. The user can then see all images they've added. The user should be able to Add/Create new image, delete, add description, and add a title. The description should not be more than 500 characters.

[Images Uploaded] Once the user selects the picture there will be a nav to the individual editor for the image. At the top there will be side by side the image and the video associated it with it. The user will need to tap on the image and it will cover the screen so they can look at what they uploaded. The user will be able to tap on the video and make it full screen so they can see what was generated, if not generated yet, it will use a placeholder that's inactive and shows where the video will be. When the video is processing it will flash with a loading animation type to display it's working on it.  

The user should be able to add a prompt describe what they want but there should be an optimized prompt (created by the coding agent according to context it reads in these requirements) that is in the system prompt for the user to get the best results possible according to the goal of the app. The user should be able to steer but system prompt should allow for this not to get jailbroken or turned into other use-cases than what we are supposed to be doing with this tool. 

Once the user enters the Title of the image, description (500 chars) and everything else, the submit button becomes available and the loading animation begins for the placeholder video div. 

[Conversation about this image]
After the user has entered the information starter set for the image, that becomes a set of fields that are editable only after pressing the edit button. The only fields the user will be able to change then are the title and description. This will have no effect on the original prompt.

If the user wants to re-prompt the video and make changes, they can, but this will be done via the comments. Each comment they send will trigger a re-do on the video, so they will need to confirm they want to send this comment before it does. 

Each comment will function as a version history. The first comment will always be the initial prompt. 

The next comment will have context of all of the previous comments and changes. The user needs to be told how comments work with a [HELP] button they can tap to understand how this works. It will bring up a modal that explains the project. 


3. There will need to be a Nav button for Settings. In there the user can change their credit card via a form, the theme light or dark, their email and other contact info. Lastly they can "log out" from here also. 

At first we will not allow logging in bc we dont want to blow the scope out, so for now we will have in the nav menu all available links the user can nav to even if they do not log in. 

<requirements>


<instructions>
Although these requirements are strict, there may be some interpretation of how to implement these things. Use best practices of modern UX UI, design, and systems to create this page.

1. Start with wireframes to orient yourself. 
2. Create 3-subagents to critique your wireframe plan.
3. Each subagent will take a different persona: 1 bullish/loves your implementation, 1 who is on the fence, and 1 who thinks you don't know what you're doing and has opinions about it all. 
4. You will take all feedback and attempt to implement the most objective and simple human friendly interface possible. 
5. The application should feel luxurious and simple. Think Mercedes/Apple/F1/etc. 

</instructions>


<style_system>
Included in this /resources/ folder are 3 photos
1. A photo me.png
2. A photo my shirt.png
3. A photo of my watch.png

You are to take these 3 elements of my style, and implement a smart and beautiful style system which works with the information inside of "<instructions>" and the "<requirements>" for this project. 

</style_system>

<technical_requirements>
NextJS
Local Sqllite
Waitlist form to sqlite
Dbdocs ERD
tailwindcss
.env for secrets 
.gitignore with .env, sqlite, etc. 

</technical_requirements>










