// The quiz questions: five for every animal. Each one is [question, right answer, wrong, wrong, why].
// The right answer always comes first here; quizFor() mixes the order. Every answer can be found on the animal's page.
export const QUIZZES = {
  lion: [
    ['What is a group of lions called?', 'A pride', 'A pack', 'A herd', 'A pride is made of related females, their cubs and a few adult males.'],
    ['How far away can a lion’s roar be heard?', 'Up to 8 km', 'Up to 100 m', 'Up to 200 km', 'Roaring helps the pride stay in touch and tells other lions to keep away.'],
    ['Who does most of the hunting for the pride?', 'The lionesses', 'The cubs', 'The oldest male', 'Lionesses often hunt as a team, which helps them catch big animals like zebras.'],
    ['How long can a lion rest or sleep in one day?', 'Up to 20 hours', 'About 8 hours', 'Only 1 hour', 'Lions save their energy for hunting.'],
    ['Outside Africa, where do wild lions still live?', 'India', 'Brazil', 'Australia', 'One small population lives in and around the Gir Forest of India.'],
  ],
  elephant: [
    ['How long is an elephant pregnancy?', '22 months', '9 months', '12 months', 'That is almost two years, longer than any other mammal.'],
    ['Who leads an elephant family?', 'The oldest female', 'The biggest male', 'The youngest calf', 'She is called the matriarch.'],
    ['How do big ears help an elephant?', 'They let heat escape', 'They help it fly', 'They store water', 'The ears work like radiators and keep the elephant cool.'],
    ['How can elephants notice a rumble from far away?', 'They feel it through the ground', 'They see it in the sky', 'They smell it in the water', 'Their low rumbles travel through the ground for kilometres.'],
    ['How much food can an elephant eat in a day?', 'Up to 150 kg', 'Up to 5 kg', 'Up to 5,000 kg', 'It eats grass, leaves, bark, roots and fruit for much of the day.'],
  ],
  giraffe: [
    ['How many bones are in a giraffe’s neck?', '7', '14', '30', 'You have 7 too! Each giraffe neck bone is just much longer.'],
    ['How long is a giraffe’s tongue?', 'About 45 cm', 'About 5 cm', 'About 3 m', 'It is long and tough enough to wrap around thorny branches.'],
    ['What is different on every giraffe?', 'The spot pattern', 'The number of legs', 'The number of neck bones', 'No two giraffes have the same spots.'],
    ['What do giraffes love to eat?', 'Acacia leaves', 'Fish', 'Mice', 'They can reach leaves that other animals cannot.'],
    ['How long do giraffes often sleep at a time?', 'A few minutes', 'A whole day', 'A whole week', 'Short naps help them stay alert for danger.'],
  ],
  zebra: [
    ['Scientists think zebra stripes may help to…', 'Keep biting flies away', 'Keep warm', 'Swim faster', 'Tests show that flies find it hard to land on stripes.'],
    ['What colour is a zebra’s skin under the fur?', 'Dark', 'Bright pink', 'Green', 'Only the fur is striped. The skin under it is dark.'],
    ['How could you tell two zebras apart?', 'By their stripes', 'By how many legs they have', 'By how many ears they have', 'Every zebra has its own stripe pattern, a bit like a fingerprint.'],
    ['What do zebras eat most?', 'Grass', 'Meat', 'Fish', 'They eat mostly tough grasses, with some leaves and herbs.'],
    ['Which animals often travel with zebras?', 'Wildebeest', 'Penguins', 'Polar bears', 'Each year huge herds move together to find fresh grass and water.'],
  ],
  fox: [
    ['What is a fox’s bushy tail called?', 'A brush', 'A plume', 'A mane', 'It is big and fluffy, just like a brush.'],
    ['How does a fox find a mouse under the snow?', 'It listens for it', 'It melts the snow', 'It waits for spring', 'It hears the mouse move, then leaps high and pounces.'],
    ['What does a fox do with its tail when it is cold?', 'Uses it as a blanket', 'Buries it in the snow', 'Drops it off', 'It wraps the fluffy tail around itself to stay warm.'],
    ['What do red foxes eat?', 'Both animals and plants', 'Only plants', 'Only fish', 'Foxes are omnivores: mice, birds, insects, berries and fruit are all food.'],
    ['How does a red fox usually hunt?', 'Alone', 'In a pack of twenty', 'With wolves', 'Wolves hunt in family packs, but a fox hunts by itself.'],
  ],
  panda: [
    ['What makes up about 99% of a giant panda’s diet?', 'Bamboo', 'Fish', 'Fruit', 'A panda eats 12 to 38 kg of bamboo every day.'],
    ['How long can a panda spend eating in one day?', 'Up to 14 hours', 'Up to 1 hour', 'Up to 10 minutes', 'Bamboo gives little energy, so pandas need a lot of it.'],
    ['What helps a panda hold bamboo?', 'A wrist bone that works like a thumb', 'A long, curly tail', 'Sticky feet', 'This special bone helps it grip the stems.'],
    ['What kind of animal is a giant panda?', 'A bear', 'A cat', 'A monkey', 'Pandas are bears, even though they eat mostly plants.'],
    ['How much does a newborn panda weigh?', '100–200 g', '5–10 kg', '50 kg', 'It is tiny: only about 1/900 of its mother’s weight.'],
  ],
  kangaroo: [
    ['A baby kangaroo is called a…', 'Joey', 'Cub', 'Kit', 'A joey grows up in its mother’s pouch.'],
    ['How far can a red kangaroo go in one hop?', 'About 8 m', 'About 50 cm', 'About 100 m', 'That is about as long as two cars parked in a line.'],
    ['How big is a newborn joey?', 'Like a jellybean', 'Like a football', 'Like a cat', 'It is only about 2 cm long.'],
    ['How does a kangaroo use its tail when it moves slowly?', 'Like a fifth leg', 'Like a fan', 'Like a fishing rod', 'The strong tail pushes on the ground and helps it walk.'],
    ['Where do wild red kangaroos live?', 'Australia', 'Africa', 'South America', 'They live in the deserts and dry grasslands of mainland Australia.'],
  ],
  wolf: [
    ['Which pet is descended from wolves?', 'Dogs', 'Cats', 'Rabbits', 'Every dog, big or small, comes from ancient wolves.'],
    ['What is a wolf pack usually?', 'A family', 'A group of strangers', 'Only males', 'It is a mother, a father and their pups from the last few years.'],
    ['How far can a wolf’s howl carry?', 'About 10 km', 'About 100 m', 'About 1,000 km', 'Howling helps the pack find each other.'],
    ['What are wolf pups like when they are born?', 'Deaf and blind', 'Ready to run', 'As big as their mother', 'They grow up safely in a den until they are strong enough.'],
    ['Which animals do wolves hunt?', 'Deer and elk', 'Elephants', 'Whales', 'They also catch smaller animals like beavers and hares.'],
  ],
  jaguar: [
    ['What are a jaguar’s spots called?', 'Rosettes', 'Stripes', 'Freckles', 'Many jaguar rosettes have small dots inside. A leopard’s usually don’t.'],
    ['What do jaguars think of water?', 'They love it and swim well', 'They are scared of it', 'They never go near it', 'Jaguars often hunt along rivers.'],
    ['How big is the jaguar among the world’s cats?', 'Third largest', 'The largest', 'The smallest', 'Only tigers and lions are bigger.'],
    ['What can you see close up on a black jaguar?', 'Its spots are still there', 'It has stripes', 'It has no fur', 'Its fur is so dark that the spots are hard to see.'],
    ['What can a jaguar bite through?', 'A turtle’s shell', 'A steel door', 'A car', 'It has a very strong bite.'],
  ],
  sloth: [
    ['Why does a sloth’s fur look a bit green?', 'Algae grow in it', 'It paints itself', 'It eats grass', 'The tiny green algae help it hide among the leaves.'],
    ['Why does a sloth move so slowly?', 'To save energy', 'Its feet are too big', 'It is always lost', 'Leaves give it very little energy, so it does not waste any.'],
    ['Why can this sloth turn its head so far?', 'It has extra neck bones', 'It has no neck', 'It has two heads', 'It can turn its head much further than you can.'],
    ['What are sloths surprisingly good at?', 'Swimming', 'Running', 'Flying', 'They are slow on the ground, but they swim well.'],
    ['How does a sloth hang from a branch?', 'With long, curved claws', 'With glue on its feet', 'With its teeth', 'It spends nearly its whole life in the trees.'],
  ],
  llama: [
    ['Which animal is a relative of the llama?', 'The camel', 'The sheep', 'The horse', 'Llamas are in the camel family, but they have no hump.'],
    ['What is a baby llama called?', 'A cria', 'A foal', 'A lamb', 'A mother llama hums to her cria.'],
    ['What might an annoyed llama do?', 'Spit', 'Roar', 'Climb a tree', 'It mostly spits at other llamas.'],
    ['What may a llama do if its load is too heavy?', 'Sit down and refuse to move', 'Run faster', 'Throw a party', 'Llamas know when enough is enough!'],
    ['Which mountains do llamas come from?', 'The Andes', 'The Alps', 'The Himalayas', 'People in South America have kept llamas there for thousands of years.'],
  ],
  gorilla: [
    ['What is the big male leader of a gorilla family called?', 'A silverback', 'A goldenback', 'A greenback', 'He is named after the silver hair on his back.'],
    ['What does every gorilla have, a bit like your fingerprint?', 'Its own nose print', 'Its own hat', 'Its own footprint colour', 'The lines on a gorilla’s nose are different on every gorilla.'],
    ['Where does a gorilla sleep at night?', 'In a fresh nest of leaves', 'In a river', 'In an old snow cave', 'It builds a new nest every night.'],
    ['Why does a male gorilla beat his chest?', 'To show how big he is', 'To make it rain', 'To clean his fur', 'It lets others know he is strong, often without a fight.'],
    ['How do gorillas usually walk?', 'On their feet and knuckles', 'On tiptoes', 'By hopping', 'Walking like this is called knuckle-walking.'],
  ],
  lemur: [
    ['Where do wild ring-tailed lemurs live?', 'Madagascar', 'Brazil', 'India', 'They live in the south of Madagascar, and nowhere else in the wild.'],
    ['Who is in charge of a ring-tailed lemur troop?', 'The females', 'The biggest male', 'The babies', 'The females get the first choice of food and resting places.'],
    ['How do these lemurs warm up in the morning?', 'They sit in the sun with open arms', 'They roll in the snow', 'They light a fire', 'The sun warms their bellies.'],
    ['What is a “stink fight”?', 'Males waving smelly tails', 'Lemurs throwing fruit', 'Lemurs jumping in mud', 'They rub scent on their tails and wave them at each other.'],
    ['Why do they hold their tails up high when they walk?', 'So the group can stay together', 'To catch the rain', 'To pick fruit', 'The striped tails are easy to see and follow.'],
  ],
  orangutan: [
    ['What does the name “orangutan” mean?', 'Person of the forest', 'Orange monkey', 'King of the trees', 'It comes from Malay: “orang” is person and “hutan” is forest.'],
    ['What do orangutans use when it rains?', 'Big leaves as umbrellas', 'Flat stones as hats', 'Mud as a raincoat', 'They hold the leaves over their heads.'],
    ['Where do orangutans spend most of their time?', 'In the trees', 'Under the ground', 'In the sea', 'They are the largest animals that live mostly in trees.'],
    ['What is the biggest danger to orangutans?', 'Forests being cut down', 'Too much fruit', 'Snow storms', 'Without the forest they lose their home and their food.'],
    ['Which island does the Bornean orangutan live on?', 'Borneo', 'Madagascar', 'Greenland', 'Indonesia, Malaysia and Brunei share this island.'],
  ],
  penguin: [
    ['Who keeps the egg warm on his or her feet?', 'The father', 'The mother', 'Nobody', 'He does it for about two months without eating.'],
    ['How deep can an emperor penguin dive?', 'More than 500 m', 'About 2 m', 'About 20 m', 'One dive can last over 20 minutes.'],
    ['What do penguins use their wings for?', 'Swimming', 'Flying', 'Digging tunnels', 'Penguins cannot fly. Their wings work as flippers.'],
    ['How do emperor penguins stay warm in a storm?', 'They huddle together', 'They fly to the desert', 'They hide in trees', 'They take turns in the warm middle of the group.'],
    ['What do emperor penguins eat?', 'Fish, krill and squid', 'Seaweed and grass', 'Polar bears', 'They catch their food under the sea ice.'],
  ],
  dolphin: [
    ['How does a dolphin find food in dark water?', 'With clicks and echoes', 'With glowing eyes', 'With its nose', 'This is called echolocation. The echo tells it where the fish are.'],
    ['How does a dolphin breathe?', 'Through a blowhole', 'Through gills', 'Through its skin', 'The blowhole is on top of its head, so it comes up for air.'],
    ['What is a group of dolphins called?', 'A pod', 'A pride', 'A flock', 'Pods often work together to catch fish.'],
    ['What kind of animal is a dolphin?', 'A mammal', 'A fish', 'A reptile', 'Dolphins breathe air and feed their babies milk.'],
    ['What does a dolphin have that works like a name?', 'Its own whistle', 'Its own colour', 'Its own bubble shape', 'Each dolphin has a signature whistle.'],
  ],
  eagle: [
    ['What does a bald eagle eat the most?', 'Fish', 'Seeds', 'Insects', 'It catches fish with its sharp talons.'],
    ['Is a bald eagle really bald?', 'No, its head has white feathers', 'Yes, it has no feathers there', 'Only in summer', 'From far away the white head only looks bald.'],
    ['What colour is a young bald eagle?', 'Brown all over', 'White all over', 'Bright blue', 'It gets its white head and tail when it is about five years old.'],
    ['What do eagle pairs do with their nest each year?', 'Come back and make it bigger', 'Throw it in the river', 'Give it to a bear', 'Some nests weigh more than a tonne!'],
    ['Which country has the bald eagle as its national bird?', 'The United States', 'Egypt', 'Japan', 'You can find it on many American coins and badges.'],
  ],
  philippineeagle: [
    ['Where do wild Philippine eagles live?', 'Only in the Philippines', 'All over Africa', 'In Canada and Alaska', 'It is the national bird of the Philippines, and lives in no other country.'],
    ['What is special about its head?', 'A shaggy crest of feathers', 'Two small horns', 'It has no feathers', 'The long feathers look a bit like a lion’s mane.'],
    ['What was this eagle once called?', 'The monkey-eating eagle', 'The fish-eating eagle', 'The snow eagle', 'It got its new name in 1978. It hunts many other animals too, not just monkeys.'],
    ['How many chicks does a pair usually raise at a time?', 'One', 'Five', 'Twelve', 'It takes about two years to raise one chick, so every chick is precious.'],
    ['What does this eagle need to live?', 'Big, old forests', 'Sandy deserts', 'Icy seas', 'It nests and hunts in the rainforest, so saving the trees helps the eagle.'],
  ],
  tiger: [
    ['What is special about a tiger’s stripes?', 'Every tiger has its own pattern', 'They glow at night', 'They change every week', 'The stripes are like a fingerprint. No two tigers are the same.'],
    ['What do tigers think of water?', 'They like it and swim well', 'They never go near it', 'They only drink sea water', 'Tigers are strong swimmers, and a swim cools them down.'],
    ['What is on the back of a tiger’s ears?', 'A white spot', 'A blue stripe', 'A long tuft of hair', 'There is one white spot on the back of each ear.'],
    ['What do tigers eat the most?', 'Deer and wild pigs', 'Grass and leaves', 'Fruit and nuts', 'Tigers are meat eaters.'],
    ['How do stripes help a tiger?', 'They help it hide', 'They keep it dry', 'They make it run faster', 'In tall grass and between trees, a striped cat is hard to see.'],
  ],
  polarbear: [
    ['What colour is a polar bear’s skin?', 'Black', 'White', 'Pink', 'You cannot see it, because thick fur covers it.'],
    ['What do polar bears eat the most?', 'Seals', 'Penguins', 'Seaweed', 'No penguins live in the Arctic, so they never meet!'],
    ['What helps a polar bear walk on ice?', 'Fur under its paws', 'Sticky toes', 'Flat, bare feet', 'The fur helps so that it does not slip.'],
    ['Where are polar bear cubs born?', 'In a den in the snow', 'On a sandy beach', 'Up in a tree', 'The mother digs the den and usually has two cubs.'],
    ['Why is melting sea ice a problem for polar bears?', 'They need it to find food', 'They eat the ice', 'They cannot swim', 'They look for seals on the frozen sea.'],
  ],
  seaturtle: [
    ['Why is it called a green sea turtle?', 'It has green fat inside its body', 'It has a bright green shell', 'It eats green apples', 'Its shell is mostly brown.'],
    ['What do grown-up green turtles eat?', 'Seagrass and algae', 'Big fish', 'Sea birds', 'They are plant eaters.'],
    ['Where does a mother go to lay her eggs?', 'Back to where she hatched', 'To the deep sea', 'Up a river', 'She lays them in the sand of a beach there.'],
    ['What makes more turtle babies turn out as girls?', 'A warm nest', 'A cooler nest', 'A full moon', 'The warmth of the sand decides if a baby is a boy or a girl.'],
    ['What good news came in 2025?', 'It is no longer Endangered', 'It learned to fly', 'It moved to the Arctic', 'It is now Least Concern, because people protected beaches and eggs for many years.'],
  ],
  clownfish: [
    ['Where does a clownfish live?', 'In a sea anemone', 'In a coconut', 'In a river', 'The stinging arms of the anemone keep bigger fish away.'],
    ['What helps to protect a clownfish from the stings?', 'Slimy mucus on its skin', 'A hard shell', 'Thick fur', 'Scientists still study how the mucus works.'],
    ['Who is the boss of a clownfish group?', 'The biggest fish, a female', 'The smallest fish', 'The oldest male', 'All of them start life as males. The biggest one becomes the female.'],
    ['Who looks after the eggs?', 'The father', 'A crab', 'Nobody', 'He fans the eggs with his fins, which brings them fresh water.'],
    ['How long do the eggs take to hatch?', 'About a week', 'About a year', 'About one hour', 'It takes about 6 to 8 days.'],
  ],
  shark: [
    ['Which part of a great white shark is white?', 'Its belly', 'Its back', 'Its whole body', 'Its back is grey.'],
    ['What happens when a shark loses a tooth?', 'A new one grows', 'It stops eating', 'It has a gap for ever', 'It has about 300 teeth and grows new ones all its life.'],
    ['What is special about this shark, compared with most fish?', 'It can keep parts of its body warm', 'It has fur', 'It lives in trees', 'Most fish are as cold as the water around them.'],
    ['What tiny signals can a shark feel?', 'Electric signals', 'Radio music', 'Moonlight', 'Every animal makes a tiny bit of electricity when it moves.'],
    ['What is the biggest danger for these sharks?', 'Fishing', 'Jellyfish', 'Seaweed', 'Many are caught by accident in nets, so careful fishing helps them.'],
  ],
  humpback: [
    ['Which humpback whales sing?', 'Only the males', 'Only the babies', 'Only the females', 'They can sing the same song again and again for hours.'],
    ['How can a humpback catch small fish?', 'With a ring of bubbles', 'With a fishing rod', 'With sticky feet', 'The bubbles go around the fish like a net.'],
    ['How do scientists tell humpbacks apart?', 'By the pattern under the tail', 'By their names', 'By their hats', 'Every humpback has its own pattern, like a fingerprint.'],
    ['Where do humpbacks have their babies?', 'In warm seas', 'Under the ice', 'On a beach', 'They spend the winter in warm water and the summer in cold water full of food.'],
    ['What do humpback whales eat?', 'Krill and small fish', 'Seals', 'Seaweed', 'One of the biggest animals on Earth eats very small ones!'],
  ],
  octopus: [
    ['How many hearts does an octopus have?', 'Three', 'One', 'Eight', 'And its blood is blue!'],
    ['How does an octopus hide?', 'It changes its colour and skin', 'It closes its eyes', 'It turns off the light', 'In a moment it can look like the rocks around it.'],
    ['What can an octopus do with its suckers?', 'Taste', 'Sing', 'Breathe air', 'The suckers hold on tight, and they can taste too.'],
    ['How can it squeeze through tiny gaps?', 'It has no bones', 'It is made of water', 'It folds its bones', 'Its beak is the only hard part of its body.'],
    ['What happens if it loses an arm?', 'It grows a new one', 'It uses a stick', 'It becomes a squid', 'Growing back takes a while, but the new arm works too.'],
  ],
  barnowl: [
    ['What shape is a barn owl’s face?', 'A heart', 'A star', 'A square', 'The shape helps to guide sound to its ears.'],
    ['What sound does a barn owl make?', 'It screeches and hisses', 'It hoots', 'It sings a sweet song', 'Many other owls hoot, but not this one.'],
    ['Why does a mouse not hear a barn owl coming?', 'Soft feathers make it almost silent', 'It walks instead of flying', 'It only hunts in thunderstorms', 'The soft feather edges keep the air quiet.'],
    ['What is a pellet?', 'A ball of fur and bones it spits out', 'Its egg', 'Its nest', 'Owls swallow small animals whole and cannot digest the fur and bones.'],
    ['What is special about its ears?', 'One is higher than the other', 'They are longer than its wings', 'It has only one', 'Each ear hears a sound a little differently, and that tells the owl where the mouse is.'],
  ],
  macaw: [
    ['What do macaws eat at a riverbank?', 'Clay', 'Fish', 'Shells', 'Scientists still study why they do it.'],
    ['How much of a scarlet macaw’s length is tail?', 'About half', 'Almost nothing', 'About a tenth', 'It is a long, pointed tail.'],
    ['How long do two macaws stay together?', 'For life', 'For one day', 'For one summer', 'You often see them flying side by side.'],
    ['What can a macaw do with its beak?', 'Crack very hard nuts', 'Dig tunnels', 'Catch big fish', 'It eats fruit, nuts and seeds, and some shells are very hard.'],
    ['Which country has it as its national bird?', 'Honduras', 'Canada', 'Egypt', 'People in Honduras help wild macaws to come back.'],
  ],
  hummingbird: [
    ['How many times do its wings beat in one second?', 'About 50 times', 'About 2 times', 'About 5,000 times', 'That is so fast that you only see a blur.'],
    ['What can a hummingbird do that most birds cannot?', 'Fly backwards', 'Swim under water', 'Run faster than a horse', 'It can also stay still in the air, like a helicopter.'],
    ['What does it use to hold its nest together?', 'Spider silk', 'Mud and stones', 'Honey', 'The silk is sticky and strong.'],
    ['Which of them have the shiny red throat?', 'Grown-up males', 'All the females', 'Only the chicks', 'Females have a pale throat.'],
    ['What does it drink from flowers?', 'Nectar', 'Milk', 'Salt water', 'Nectar is sweet and full of energy. It eats small insects and spiders too.'],
  ],
};

export const TO_WIN = 4; // right answers needed for the star

const shuffle = list => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
// The questions of one animal in a new order, as { q, options, answer, why }.
export const quizFor = id => shuffle(QUIZZES[id] || []).map(([q, right, ...rest]) => {
  const why = rest.pop(), options = shuffle([right, ...rest]);
  return { q, options, answer: options.indexOf(right), why };
});
