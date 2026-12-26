// How to make each kind of food. Edit freely.
// Each guide: name, the words that match it, words that rule it out, effort, and one or more ways to make it.
// Each way: [what it's called, about how many minutes, [steps], extra step if it's frozen leftovers]
// A step that says "3 minutes" or "45 seconds" gets a timer button by itself.
// Microwave times suit a 1000 to 1100 watt oven. Safe temperatures and leftover advice follow USDA food safety guidance.
window.FOOD_GUIDES = (() => {
const HOT = 'Check that it\'s steaming hot all the way through, 165°F if you have a food thermometer. If not, heat it a little longer and check again.';
const OVEN = 'Turn off the oven.', STOVE = 'Turn off the stove.', BITE = 'Sit down and take one bite.';
const FROZEN = 'It\'s frozen, so first microwave it on half power for 3 minutes. Break it apart with a fork.';
const FROZEN_POT = 'It\'s frozen, so first warm it in the pot on low with a splash of water for 10 minutes. Break it apart as it softens.';
const plate = 'Get out a microwave-safe plate and a paper towel.';
const food = [
['eggs', 'Eggs', /\beggs?\b/, /noodle|roll|plant|nog|salad|chocolate|candy|waffle|sandwich|muffin/, 'quick', [
  ['Scrambled, stove', 7, ['Get out a pan, a bowl, a fork and butter.', 'Crack 2 eggs into the bowl. Add 2 tablespoons of milk and beat with the fork.', 'Melt a little butter in the pan on medium-low.', 'Pour in the eggs. Stir slowly for 3 minutes, until no liquid egg is left.', STOVE, BITE]],
  ['Scrambled, microwave', 4, ['Get out a big microwave-safe mug and a fork. Rub a little butter or oil inside the mug.', 'Crack in 2 eggs. Add 2 tablespoons of milk and beat with the fork.', 'Microwave on high for 45 seconds, then stir.', 'Microwave for 30 seconds more. If any egg is still runny, do 15 more.', 'Let it sit for 1 minute. The mug will be hot.', BITE]],
  ['Hard-boiled', 25, ['Put large eggs in a pot. Cover them with cold water, 1 inch over the top.', 'Bring the water to a full boil on high.', 'Turn off the stove and move the pot off the heat. Cover it and wait 12 minutes.', 'Put the eggs in cold water for 5 minutes.', 'Crack, peel and eat.']]]],
['pbtoast', 'Peanut butter toast', /peanut butter.*(toast|bread)|toast.*peanut butter/, null, 'quick', [
  ['Toaster', 4, ['Get out bread, peanut butter, a knife and a plate.', 'Toast the bread on medium for 2 minutes, or until golden.', 'Spread peanut butter on while it\'s warm.', BITE]]]],
['grilledcheese', 'Grilled cheese', /grilled cheese/, null, 'quick', [
  ['Stove', 10, ['Get out a pan, 2 slices of bread, cheese, butter and a spatula.', 'Butter one side of each slice.', 'Heat the pan on medium-low for 1 minute.', 'Put one slice in, butter side down. Add the cheese, then the other slice, butter side up.', 'Cook for 3 minutes, until the bottom is golden.', 'Flip it. Cook for 3 minutes more, until the cheese melts.', STOVE, 'Cut it in half. Let it cool for 1 minute, then take one bite.']]]],
['quesadilla', 'Quesadilla', /quesadilla/, null, 'quick', [
  ['Stove', 7, ['Get out a pan, a tortilla, shredded cheese and a spatula.', 'Heat the pan on medium for 1 minute.', 'Lay the tortilla in the pan. Cover half with cheese and fold it over.', 'Cook for 2 minutes, until the bottom is golden.', 'Flip it. Cook for 2 minutes more, until the cheese melts.', STOVE, 'Cut it up and take one bite.']],
  ['Microwave', 2, ['Put a tortilla on a microwave-safe plate. Cover half with cheese and fold it over.', 'Microwave on high for 40 seconds, until the cheese melts.', 'Let it cool for 1 minute, then take one bite.']]]],
['cupnoodles', 'Cup noodles', /cup (of )?noodles?|noodle cup|instant noodle/, null, 'quick', [
  ['Boiling water', 6, ['Peel the lid back halfway.', 'Boil about 2 cups of water in a kettle or pot.', 'Pour the water in slowly, up to the line inside the cup.', 'Close the lid. Wait 3 minutes.', 'Stir. Let it cool for 2 minutes, because it will be very hot.', BITE]]]],
['ramen', 'Ramen packet', /ramen/, null, 'quick', [
  ['Stove', 8, ['Get out a pot, a bowl and a fork.', 'Boil 2 cups of water on high.', 'Add the noodles. Cook for 3 minutes, stirring now and then.', STOVE, 'Stir in the seasoning packet. Use half for less salt.', 'Pour it into the bowl. Let it cool for 2 minutes, then take one bite.']],
  ['Microwave', 7, ['Put the noodles in a big microwave-safe bowl. Add 2 cups of water.', 'Microwave on high for 3 minutes, then stir.', 'Microwave for 1 minute more, until the noodles are soft.', 'Carefully take out the hot bowl. Stir in the seasoning packet.', 'Let it cool for 2 minutes, then take one bite.']]]],
['macbox', 'Boxed mac and cheese', /mac(aroni)?\s*(and|&|n|'n'?)?\s*cheese/, /frozen|cup|bites/, 'cook', [
  ['Stove', 15, ['Get out a pot, a strainer, butter and milk.', 'Boil 6 cups of water on high.', 'Add the pasta. Cook for 7 minutes, stirring now and then. Taste one to see if it\'s soft.', STOVE, 'Drain the pasta in the strainer over the sink.', 'Put it back in the pot. Stir in the cheese packet, plus the butter and milk listed on the box.', BITE]]]],
['pizzafrozen', 'Frozen pizza', /pizza/, /roll|bite|sauce|dough|crust mix|pocket|cracker/, 'cook', [
  ['Oven', 30, ['Turn the oven on to the temperature on the box. 400°F is common.', 'Take off all the plastic and cardboard.', 'When the oven is hot, put the pizza in.', 'Bake for 12 minutes, then look. It\'s done when the cheese is bubbly and the crust is golden. Many need 15 to 20.', 'Take it out with oven mitts.', OVEN, 'Let it cool for 3 minutes. Cut it and take one bite.']]]],
['pizzarolls', 'Pizza rolls or bites', /pizza (rolls?|bites?)|bagel bites|hot pocket|pizza pocket/, null, 'quick', [
  ['Oven', 25, ['Turn the oven on to 425°F, or the temperature on the package.', 'Spread them on a baking sheet in one layer.', 'When the oven is hot, bake for 10 minutes, then check. They should be golden and hot inside.', 'Take them out with oven mitts.', OVEN, 'Let them cool for 3 minutes. The filling is hotter than the outside.', BITE]],
  ['Microwave', 4, ['Put one serving on a microwave-safe plate.', 'Microwave on high for 60 seconds, then check. Follow the package if it gives a longer time.', 'Let it cool for 2 minutes. The filling is hotter than the outside.', BITE]]]],
['burritofrozen', 'Frozen burrito', /burrito|chimichanga/, /bowl|seasoning|tortilla/, 'quick', [
  ['Microwave', 5, ['Take off the wrapper. Wrap the burrito in a damp paper towel on a microwave-safe plate.', 'Microwave on high for 60 seconds, then turn it over.', 'Microwave for 60 seconds more.', 'Let it sit for 1 minute, so the heat evens out.', 'Cut it in half. ' + HOT, BITE]],
  ['Oven, crispy', 50, ['Turn the oven on to 350°F, or the temperature on the package.', 'Take off the wrapper. Wrap the burrito in foil and put it on a baking sheet.', 'When the oven is hot, bake for 35 minutes.', 'Take it out with oven mitts and open the foil carefully.', OVEN, 'Cut it in half. ' + HOT, BITE]]]],
['nuggets', 'Nuggets, tenders or fish sticks', /nuggets?|chicken (tenders?|strips?|fingers?|bites?|fries)|popcorn chicken|fish sticks?|corn dogs?|mozzarella sticks?/, null, 'cook', [
  ['Oven', 30, ['Turn the oven on to 400°F, or the temperature on the package.', 'Spread one serving on a baking sheet in one layer.', 'When the oven is hot, bake for 10 minutes.', 'Turn them over. Bake for 6 minutes more, until crisp.', 'Take them out with oven mitts.', OVEN, 'Cut one open. ' + HOT, BITE]],
  ['Air fryer', 14, ['Set the air fryer to 400°F.', 'Put one serving in the basket in one layer.', 'Cook for 5 minutes, then shake the basket.', 'Cook for 5 minutes more, until crisp.', 'Cut one open. ' + HOT, BITE]]]],
['fries', 'Frozen fries or tots', /\bfries\b|tater tots?|\btots\b|hash browns?/, null, 'cook', [
  ['Oven', 35, ['Turn the oven on to 425°F, or the temperature on the bag.', 'Spread one serving on a baking sheet in one layer.', 'When the oven is hot, bake for 12 minutes.', 'Turn them over. Bake for 8 minutes more, until golden and crisp.', 'Take them out with oven mitts.', OVEN, 'Let them cool for 2 minutes, then take one bite.']],
  ['Air fryer', 17, ['Set the air fryer to 400°F.', 'Fill the basket no more than half full.', 'Cook for 8 minutes, then shake the basket.', 'Cook for 6 minutes more, until crisp.', BITE]]]],
['hotdog', 'Hot dogs', /hot ?dogs?|frankfurters?|\bfranks\b/, /buns?\b/, 'quick', [
  ['Stove', 10, ['Boil enough water in a small pot to cover the hot dogs.', 'Add the hot dogs and turn the heat to medium-low.', 'Cook for 5 minutes.', STOVE, HOT, 'Lift them out with tongs. Put one in a bun and take one bite.']],
  ['Microwave', 2, [plate, 'Poke the hot dog with a fork a few times. Wrap it in the paper towel.', 'Microwave on high for 40 seconds.', HOT, 'Put it in a bun and take one bite.']]]],
['burger', 'Raw burger patty', /burgers?|ground (beef|chuck)/, /buns?\b|helper|seasoning/, 'cook', [
  ['Stove', 14, ['Get out a pan, a spatula and a plate. Wash your hands after touching raw meat.', 'Heat the pan on medium-high for 2 minutes.', 'Put the patty in. Cook for 4 minutes without moving it.', 'Flip it. Cook for 4 minutes more.', 'Check the middle with a food thermometer: 160°F, or 165°F for turkey or chicken. If it\'s lower, keep cooking. Color alone can fool you.', STOVE, 'Put it on a clean plate, add a bun and take one bite.']]]],
['chickenraw', 'Raw chicken breast', /chicken (breasts?|thighs?)/, /nugget|canned|lunch|deli/, 'cook', [
  ['Oven', 40, ['Turn the oven on to 425°F.', 'Put the thawed chicken on a baking sheet. Wash your hands after touching it.', 'Rub on a little oil, salt and pepper.', 'When the oven is hot, bake for 20 minutes.', 'Check the thickest part with a food thermometer. It has to reach 165°F. If it\'s lower, bake 5 more and check again.', OVEN, 'Let it rest for 5 minutes on a clean plate.', BITE]]]],
['mealfrozen', 'Frozen meal', /frozen (meal|dinner|entree|lasagna|mac)|tv dinner|pot pie|burrito bowl/, null, 'quick', [
  ['Microwave', 9, ['Find the microwave time on the box. Times vary a lot, so use that one.', 'Cut a slit in the plastic, or do what the box says.', 'Microwave on high for 4 minutes, or the first time on the box.', 'Peel the plastic back carefully, away from the steam. Stir.', 'Finish the time on the box.', 'Let it sit for 2 minutes.', HOT, BITE]]]],
['soup', 'Canned soup or chili', /soup|\bchili\b|chowder|\bstew\b|baked beans/, /crackers?|seasoning|powder|\bmix\b|sauce/, 'quick', [
  ['Microwave', 5, ['Get out a big microwave-safe bowl and a spoon.', 'Open the can and pour it in. If it says condensed, add 1 can of water.', 'Cover it loosely with a paper towel. Microwave on high for 2 minutes, then stir.', 'Microwave for 1 minute more, until it\'s steaming.', 'Let it sit for 1 minute. The bowl will be hot.', BITE]],
  ['Stove', 8, ['Open the can and pour it into a pot. If it says condensed, add 1 can of water.', 'Heat on medium for 5 minutes, stirring now and then, until it bubbles.', STOVE, 'Pour it into a bowl. Let it cool for 2 minutes, then take one bite.']]]],
['pasta', 'Pasta', /pasta|spaghetti|penne|macaroni|rotini|linguine|fettuccine|noodles/, /sauce|salad|soup|spaghettios/, 'cook', [
  ['Stove', 25, ['Get out a big pot, a strainer and sauce.', 'Fill the pot most of the way with water. Add a spoon of salt and boil it on high.', 'Add 1 big handful of pasta for each person. Stir.', 'Cook for 9 minutes, or the time on the box. Taste one: it should be soft but not mushy.', STOVE, 'Drain it in the strainer over the sink.', 'Put it back in the pot with the sauce. Warm it on low for 2 minutes.', 'Turn off the stove. ' + BITE]]]],
['rice', 'Rice', /\brice\b/, /krisp|cake|cracker|cereal|pudding|chex|milk|treat/, 'cook', [
  ['Stove', 30, ['Put 1 cup of white rice and 2 cups of water in a pot with a lid.', 'Bring it to a boil on high.', 'Turn the heat to low and put the lid on. Cook for 18 minutes. Don\'t lift the lid.', 'Turn off the stove. Leave the lid on for 5 minutes.', 'Fluff it with a fork and take one bite.']],
  ['Microwave pouch', 3, ['Squeeze the pouch to break up the rice. Tear the top open a little.', 'Microwave on high for 90 seconds.', 'Let it sit for 1 minute. Open it away from your face, because of the steam.', BITE]]]],
['oatmeal', 'Oatmeal', /oatmeal|\boats\b|porridge/, /cookie|bar\b|bars\b/, 'quick', [
  ['Microwave', 4, ['Put 1 packet, or half a cup of quick oats, in a deep microwave-safe bowl.', 'Add water or milk: the amount on the packet, or 1 cup for loose oats.', 'Microwave on high for 90 seconds. Watch it, because it can bubble over.', 'Stir. Let it sit for 1 minute.', 'Add fruit or sugar if you like, then take one bite.']]]],
['potato', 'Baked potato', /(baked|sweet|russet) potato(es)?|^potato(es)?$/, /chips?/, 'quick', [
  ['Microwave', 13, ['Wash the potato. Poke it all over with a fork 6 or more times.', 'Put it on a microwave-safe plate. Microwave on high for 5 minutes.', 'Turn it over with a towel or mitt. Microwave for 3 minutes more.', 'Poke it. If the fork doesn\'t slide in easily, do 1 more minute at a time.', 'Let it sit for 2 minutes. Cut it open carefully, away from the steam.', 'Add butter, cheese or salt, then take one bite.']]]],
['vegfrozen', 'Frozen vegetables', /frozen (vegetables?|veggies|broccoli|peas|corn|green beans)|mixed vegetables/, null, 'quick', [
  ['Microwave', 7, ['Put 1 cup in a microwave-safe bowl with 2 tablespoons of water.', 'Cover it with a plate. Microwave on high for 3 minutes, then stir.', 'Microwave for 1 minute more, until hot and tender.', 'Lift the plate carefully, away from the steam. Drain the water.', 'Add butter or salt, then take one bite.']]]],
['popcorn', 'Microwave popcorn', /popcorn/, /chicken|shrimp/, 'quick', [
  ['Microwave', 4, ['Take off the plastic. Put the bag in with the "this side up" side on top.', 'Set the microwave for the time on the bag, often about 3 minutes. Stay and listen.', 'Stop it when the pops are 2 seconds apart, even if there\'s time left.', 'Open the bag at the corners, away from your face.', 'Pour it into a bowl and take one bite.']]]],
['waffle', 'Frozen waffles or pancakes', /waffles?|pancakes?|toaster pastr|pop.?tarts?/, /\bmix\b|syrup|cones?/, 'quick', [
  ['Toaster', 4, ['Get out a plate and something to put on top.', 'Toast on medium for 2 minutes, or until warm and golden.', 'Add syrup, butter or fruit, then take one bite.']]]],
['toast', 'Toast or bagel', /\btoast\b|bagels?|english muffins?/, /crunch|cracker|cereal|bites/, 'quick', [
  ['Toaster', 4, ['Get out bread, butter, a knife and a plate.', 'Toast on medium for 2 minutes, or until golden.', 'Spread on butter, jam or cream cheese while it\'s warm.', BITE]]]],
['sandwich', 'Sandwich', /sandwich(es)?|\bpb ?& ?j\b/, /ice cream|cookie|frozen|breakfast/, 'ready', [
  ['Cold', 4, ['Get out 2 slices of bread, a plate and a knife.', 'Pick one filling: meat and cheese, peanut butter and jam, or tuna.', 'Put the filling on one slice. Add mayo or mustard if you like.', 'Put the other slice on top and cut it in half.', BITE]]]],
['cereal', 'Cereal', /cereal|cheerios|granola(?! bar)|corn flakes/, /\bbars?\b/, 'ready', [
  ['Bowl', 1, ['Get out a bowl and a spoon.', 'Fill the bowl about halfway with cereal.', 'Pour in milk until you can just see it.', BITE]]]],
['yogurt', 'Yogurt, pudding or applesauce', /yogurt|pudding|applesauce|cottage cheese|jell-?o/, /\bmix\b|covered/, 'ready', [
  ['Cold', 1, ['Get out a spoon.', 'Peel off the lid and stir.', 'Add fruit or granola if you have it.', 'Take one spoonful.']]]],
['apple', 'Fresh fruit', /\bapples?\b|\bpears?\b|\bpeach(es)?\b|\bgrapes\b|berries|\bplums?\b/, /pie|juice|sauce|cereal|jam|bar\b|cider/, 'ready', [
  ['Fresh', 2, ['Rinse the fruit under cool water. Rub it with your hands.', 'Dry it off. Slice it if you like, and leave out any core or pit.', 'Add peanut butter or cheese to make it more filling.', 'Take one bite.']]]],
['banana', 'Banana or orange', /\bbananas?\b|\boranges?\b|clementines?|mandarins?/, /bread|juice|pudding|chips?|chicken|soda|sherbet/, 'ready', [
  ['Fresh', 1, ['Take one.', 'Peel it.', 'Take one bite.']]]],
['bar', 'Snack bar or bag', /\b(granola|protein|cereal|snack|breakfast) bars?\b|chips\b|pretzels|crackers|trail mix|\bnuts\b/, /cheese and crackers/, 'ready', [
  ['Open and eat', 1, ['Take out one bar or one handful.', 'Get a glass of water or milk to go with it.', 'Open it and take one bite.']]]],
['cheesecrackers', 'Cheese and crackers', /cheese (and|&) crackers/, null, 'ready', [
  ['Cold', 3, ['Get out cheese, crackers, a knife and a plate.', 'Cut 4 or 5 thin slices of cheese.', 'Put each slice on a cracker.', 'Take one bite.']]]]
];
const spoon = m => ['Put one portion in a microwave-safe bowl or plate. Spread it out, with a gap in the middle.', ...m, HOT, BITE];
const left = [
['l-pizza', 'Pizza', /pizza/, null, 'ready', [
  ['Cold', 1, ['Get out a plate and a napkin.', 'Put a slice on the plate, straight from the fridge.', 'Take one bite.']],
  ['Microwave', 2, [plate, 'Put a slice on the paper towel, on the plate.', 'Microwave on high for 45 seconds.', HOT, 'Let it cool for 1 minute, then take one bite.'], FROZEN],
  ['Pan, crispy', 7, ['Get out a pan with a lid.', 'Put a slice in the pan on medium-low for 3 minutes, until the bottom is crisp.', 'Add a few drops of water to the pan, away from the pizza. Put the lid on for 2 minutes to melt the cheese.', STOVE, HOT, BITE]]]],
['l-soup', 'Soup, stew or chili', /soup|stew|chili|chowder|curry|gumbo|broth/, null, 'quick', [
  ['Microwave', 5, ['Put one portion in a big microwave-safe bowl. Cover it loosely with a paper towel.', 'Microwave on high for 2 minutes, then stir.', 'Microwave for 60 seconds more, until it\'s bubbling.', HOT, 'Let it cool for 2 minutes. The bowl will be hot.', BITE], FROZEN],
  ['Stove', 9, ['Put one portion in a pot.', 'Heat on medium for 6 minutes, stirring often, until it comes to a full boil.', STOVE, 'Pour it into a bowl. Let it cool for 2 minutes, then take one bite.'], FROZEN_POT]]],
['l-pasta', 'Pasta or noodles', /pasta|spaghetti|noodles?|mac\b|macaroni|alfredo|ravioli|ziti|lo mein|ramen/, /lasagna/, 'quick', [
  ['Microwave', 4, ['Put one portion in a microwave-safe bowl. Add 1 tablespoon of water so it doesn\'t dry out.', 'Cover it loosely with a paper towel. Microwave on high for 60 seconds, then stir.', 'Microwave for 60 seconds more. Cut any big meatballs in half so they heat through.', HOT, BITE], FROZEN],
  ['Stove', 7, ['Put one portion in a pan with 2 tablespoons of water or sauce.', 'Heat on medium-low for 5 minutes, stirring often.', HOT, STOVE, BITE]]]],
['l-casserole', 'Lasagna or casserole', /lasagna|casserole|enchiladas?|pot pie|shepherd|meatloaf/, null, 'quick', [
  ['Microwave', 5, ['Cut one portion and put it on a microwave-safe plate.', 'Cover it loosely with a paper towel. Microwave on high for 2 minutes.', 'Turn the plate. Microwave for 60 seconds more.', 'Let it sit for 1 minute.', 'Check the very middle. ' + HOT, BITE], FROZEN],
  ['Oven', 40, ['Turn the oven on to 350°F.', 'Put one portion in an oven-safe dish. Cover it with foil.', 'When the oven is hot, bake for 20 minutes.', 'Take it out with oven mitts.', OVEN, 'Check the very middle. ' + HOT, BITE]]]],
['l-fried', 'Fried or crispy food', /fried chicken|\bfries\b|nuggets?|wings?|tenders?|egg rolls?|tots/, null, 'quick', [
  ['Oven', 25, ['Turn the oven on to 400°F.', 'Spread one portion on a baking sheet.', 'When the oven is hot, bake for 10 minutes. Big pieces of chicken may need 15 to 20.', 'Take it out with oven mitts.', OVEN, HOT, BITE]],
  ['Air fryer', 7, ['Set the air fryer to 375°F.', 'Put one portion in the basket in one layer.', 'Cook for 5 minutes, then check. Big pieces of chicken need longer.', HOT, BITE]],
  ['Microwave, softer', 3, spoon(['Microwave on high for 90 seconds, turning it over halfway.']), FROZEN]]],
['l-rice', 'Rice dish', /\brice\b|stir.?fry|risotto/, null, 'quick', [
  ['Microwave', 4, ['Put one portion in a microwave-safe bowl. Break up any clumps.', 'Sprinkle on 1 tablespoon of water. Cover it with a damp paper towel.', 'Microwave on high for 60 seconds, then stir.', 'Microwave for 60 seconds more. Cut any big pieces of meat in half.', HOT, BITE], FROZEN],
  ['Stove', 7, ['Heat a little oil in a pan on medium for 1 minute.', 'Add one portion and a splash of water. Break up the clumps.', 'Cook for 5 minutes, stirring often.', HOT, STOVE, BITE]]]],
['l-sandwich', 'Burger, sandwich or wrap', /burgers?|sandwich|\bsub\b|wrap|burrito/, null, 'quick', [
  ['Microwave', 3, ['Take off cold things like lettuce and tomato.', 'Wrap it in a paper towel on a microwave-safe plate.', 'Microwave on high for 60 seconds, then turn it over.', 'Microwave for 30 seconds more.', HOT, 'Put the cold things back and take one bite.'], FROZEN],
  ['Cold', 2, ['Use this only for a sandwich that\'s meant to be cold, like deli meat or tuna.', 'Put it on a plate, straight from the fridge.', 'Take one bite.']]]],
['l-meat', 'Meat, chicken or fish', /chicken|beef|steak|pork|turkey|\bham\b|meat|ribs|roast|sausage|fish|salmon|taco/, /salad/, 'quick', [
  ['Microwave', 4, ['Slice big pieces so they heat evenly. Put one portion on a microwave-safe plate.', 'Add 1 tablespoon of water or gravy. Cover it loosely with a paper towel.', 'Microwave on high for 60 seconds, then turn the pieces over.', 'Microwave for 45 seconds more.', HOT, BITE], FROZEN],
  ['Stove', 7, ['Slice big pieces. Put a pan on medium-low with a splash of water or broth.', 'Add one portion and put the lid on. Heat for 5 minutes, turning it over halfway.', HOT, STOVE, BITE]]]],
['l-veg', 'Vegetables or potatoes', /vegetables?|veggies|broccoli|potato(es)?|beans|corn|carrots|squash/, /salad/, 'quick', [
  ['Microwave', 3, spoon(['Cover it loosely with a paper towel. Microwave on high for 60 seconds, then stir.', 'Microwave for 45 seconds more.']), FROZEN]]],
['l-salad', 'Cold salad', /salad|slaw/, null, 'ready', [
  ['Cold', 1, ['Get out a bowl and a fork.', 'Put in one portion, straight from the fridge. Stir it.', 'Take one bite.']]]],
['l-any', 'Any other leftovers', null, null, 'quick', [
  ['Microwave', 4, spoon(['Add 1 tablespoon of water if it looks dry. Cover it loosely with a paper towel.', 'Microwave on high for 60 seconds, then stir or turn it over.', 'Microwave for 60 seconds more.', 'Let it sit for 1 minute, so the heat evens out.']), FROZEN],
  ['Stove', 8, ['Put one portion in a pan with a splash of water.', 'Heat on medium-low for 6 minutes, stirring often.', HOT, STOVE, BITE]]]]
];
const make = (list, kind) => list.map(([key, name, yes, no, effort, ways]) => ({ key, name, yes, no, effort, kind, ways: ways.map(([n, mins, steps, frozen]) => ({ name: n, mins, steps, frozen })) }));
// The first match wins, so narrower foods are moved ahead of broader ones.
const first = ['pizzarolls', 'grilledcheese', 'pbtoast', 'cheesecrackers', 'cupnoodles', 'mealfrozen', 'ramen', 'macbox', 'nuggets', 'popcorn', 'oatmeal', 'soup', 'cereal', 'yogurt'];
const all = make(food, 'food');
return first.map(k => all.find(g => g.key === k)).concat(all.filter(g => !first.includes(g.key)), make(left, 'leftover'));
})();
