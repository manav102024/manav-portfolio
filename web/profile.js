// Edit this file to personalize the site. Leave optional fields empty to hide them.
window.profile = {
 name: "Manav Patel",
 role: "Full Stack Developer",
 intro: "I’m a full stack developer in Gujarat, India. I build web apps with React, TypeScript and Node.js.",
 bio: "I like the moment when an interface responds exactly as you expect. Change a date and the price updates. Add a product and the cart stays in view.",
 location: "Gujarat, India", timezone: "Asia/Kolkata",
 email: "", github: "https://github.com/manav102024", linkedin: "", resume: "",
 accentHue: 14,
 skills: {
   Frontend: ["React","TypeScript","JavaScript","Tailwind CSS","Redux Toolkit"],
   Backend: ["Node.js","Express","MongoDB","MySQL","REST APIs"],
   Tools: ["Git","GitHub","VS Code","Postman","Figma"]
 },
 projects: [
  {category:"Web apps",problem:"Rental prices depend on both the gear and the dates. A daily rate alone leaves people doing the math.",solution:"Calculate the number of rental days as soon as both dates are valid. Keep the running total beside the date controls.",title:"Camera Rental", image:"camera.webp", stack:["React","TypeScript","Tailwind CSS"], description:"Choose equipment and rental dates to see the full cost before booking.", demo:"rental", live:"", source:""},
  {category:"Web apps",problem:"Opening a separate cart breaks the flow of comparing products, especially on a small screen.",solution:"Keep the cart total visible as the catalog changes. Store quantities independently so a search never clears the cart.",title:"Mini Shop", image:"shop.webp", stack:["React","Redux Toolkit","TypeScript"], description:"A storefront with product search and a cart that updates without leaving the page.", demo:"cart", live:"", source:""}
 ]
}
