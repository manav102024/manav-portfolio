// Change the chapter images, service descriptions and featured work here.
const chapters=[
 ['','',profile.role,'keys.webp'],
 ['Web','interfaces','React · TypeScript · Tailwind CSS','shop.webp'],
 ['Data','systems','Node.js · Express · MongoDB','desk.webp'],
 ['Creative','motion','Canvas · 3D · Interaction','camera.webp']
]
const services=[
 ['Web interfaces','I turn designs into responsive pages with components you can reuse across a site.',['React','TypeScript','Tailwind CSS','Responsive layouts','Accessibility']],
 ['Online stores','I build product catalogs with instant search, filters and carts that update in place.',['Redux Toolkit','Product discovery','Cart state','Rental pricing']],
 ['Backend & APIs','I connect web apps to databases and design the routes that read and update their data.',['Node.js','Express','MongoDB','MySQL','REST APIs']],
 ['Creative coding','I make interactive visuals that respond to scrolling, dragging and touch.',['JavaScript','Canvas','3D geometry','CSS animation','Reduced motion']]
]
const strengths=[
 ['React','Interface design','I break product listings, filters and carts into components that share only the state they need.'],
 ['TypeScript','Data modeling','A shared product type keeps the catalog, detail view and cart consistent.'],
 ['Redux Toolkit','State management','The cart tracks quantity by product so changing search results never changes the order.'],
 ['Node.js','APIs','I use Express routes to connect the browser to the data it needs.'],
 ['MongoDB','Data storage','I model related data around the way an app reads and updates it.'],
 ['Canvas','Interaction','The sculpture on this site uses a depth buffer and a custom reflection map to draw a rotating surface.']
]
const experiments=[
 {category:'Experiments',title:'Chrome Forms',image:'forms.webp',stack:['JavaScript','Canvas','3D'],description:'A set of three 3D shapes rendered in the browser. Drag to change the viewing angle.',problem:'How can a portfolio show a reflective 3D object without a large model download?',solution:'Generate a mesh from curves and calculate the reflection from each point on its surface.',target:'#forms'},
 {category:'Experiments',title:'Wave Field',image:'wave.webp',stack:['JavaScript','Canvas'],description:'A field of dots that reacts to touch and cursor movement.',problem:'A mathematical wave can be hard to picture from a formula.',solution:'Plot the points in rows and let visitors adjust frequency and amplitude in real time.',target:'#lab'}
]

// Edit these milestones or add verified dates to the labels.
const journey=[
 ['Foundations','Computer science','Studying algorithms and databases helped me understand what happens between a click and a response.'],
 ['Frontend','From components to a store','I put search, product details and a cart together in Mini Shop. The challenge was keeping every view in sync.'],
 ['Full stack','Working with data','I explored API routes in Node.js and Express, and used MongoDB to practice storing and updating application data.'],
 ['Creative coding','Learning through motion','This portfolio became a place to experiment with geometry, light and interaction. Try spinning a chrome surface or shaping a wave.']
]
