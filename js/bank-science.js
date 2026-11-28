// Static science questions: [topic, question, correct, [wrong...], explanation]
const BANK_SCI = [
  // SUN
  ['sun', 'The Sun produces most of its energy through', 'nuclear fusion of hydrogen into helium in its core', ['chemical combustion of gases', 'nuclear fission of uranium', 'friction between layers of plasma'], 'In the core, hydrogen nuclei fuse into helium and release energy. It is a nuclear process, not burning.'],
  ['sun', 'Relatively cooler, darker regions on the Sun’s surface are called', 'sunspots', ['solar flares', 'prominences', 'solar wind'], 'Sunspots look dark because they are cooler than the surrounding surface.'],
  ['sun', 'A continuous stream of charged particles flowing outward from the Sun is the', 'solar wind', ['solar flare', 'corona', 'prominence'], 'Solar wind = stream of charged particles. A flare is a sudden burst of energy; a prominence is an arc of material.'],
  ['sun', 'A sudden, intense release of energy from the Sun’s surface region is a', 'solar flare', ['sunspot', 'prominence', 'photosphere'], 'Solar flares are sudden energy releases.'],
  ['sun', 'Large arcs or loops of glowing solar material extending outward from the Sun are', 'prominences', ['sunspots', 'solar winds', 'auroras'], 'Prominences are large arcs of solar material.'],
  ['sun', 'Which statement about the Sun is TRUE?', 'It is a star whose gravity keeps the planets in orbit.', ['It is the largest star in the universe.', 'It produces light by reflecting light from other stars.', 'It gets its energy from burning coal-like material.'], 'The Sun is an ordinary star; its gravity holds the solar system together.'],
  // SOLAR SYSTEM
  ['solar_system', 'Which planet is third from the Sun?', 'Earth', ['Venus', 'Mars', 'Mercury'], 'Mercury, Venus, Earth — Earth is third.'],
  ['solar_system', 'The asteroid belt is located mainly between the orbits of', 'Mars and Jupiter', ['Earth and Mars', 'Jupiter and Saturn', 'Venus and Earth'], 'The main asteroid belt lies between Mars and Jupiter.'],
  ['solar_system', 'Which group lists ONLY outer (gas/ice giant) planets?', 'Jupiter, Saturn, Uranus, Neptune', ['Mercury, Venus, Earth, Mars', 'Mars, Jupiter, Saturn, Uranus', 'Earth, Jupiter, Saturn, Neptune'], 'Outer planets: Jupiter, Saturn, Uranus, Neptune. Inner rocky planets: Mercury, Venus, Earth, Mars.'],
  ['solar_system', 'Which planet is closest to the Sun?', 'Mercury', ['Venus', 'Earth', 'Mars'], 'Count outward from Mercury.'],
  ['solar_system', 'Which is the outermost planet of the solar system?', 'Neptune', ['Uranus', 'Saturn', 'Pluto'], 'Neptune is the eighth and outermost planet; Pluto is classified as a dwarf planet.'],
  ['solar_system', 'Compared with the outer planets, the inner planets are', 'smaller and rocky', ['larger and gaseous', 'icy with thick rings', 'made mostly of hydrogen'], 'Inner planets are rocky (terrestrial); outer planets are much larger with gaseous/icy compositions.'],
  // MOON
  ['moon', 'A solar eclipse occurs when', 'the Moon passes between the Sun and Earth', ['Earth passes between the Sun and the Moon', 'the Sun passes between Earth and the Moon', 'the Moon is at the quarter phase'], 'Solar eclipse: Moon blocks the Sun from Earth. Lunar eclipse: Earth’s shadow falls on the Moon.'],
  ['moon', 'During a lunar eclipse, the Moon is darkened because', 'Earth’s shadow falls on it', ['the Moon blocks sunlight from reaching Earth', 'the Moon stops reflecting light', 'clouds cover the Moon'], 'Earth sits between Sun and Moon, casting its shadow on the Moon.'],
  ['moon', '“Waxing” means the visible lit part of the Moon is', 'increasing', ['decreasing', 'staying the same', 'turning red'], 'Waxing = growing; waning = shrinking.'],
  ['moon', 'The darkest, central part of a shadow during an eclipse is the', 'umbra', ['penumbra', 'corona', 'antumbra'], 'Umbra is the dark central shadow; penumbra is the lighter outer shadow.'],
  ['moon', 'Why does the Moon appear to shine?', 'It reflects sunlight.', ['It produces its own light by fusion.', 'It glows from volcanic heat.', 'It reflects light from Earth’s cities.'], 'The Moon makes no light of its own; it reflects sunlight.'],
  ['moon', 'Which Moon phase occurs when the Moon is between the Sun and Earth?', 'new moon', ['full moon', 'first quarter', 'waning gibbous'], 'At new moon the lit side faces away from Earth.'],
  // TIDES
  ['tides', 'Spring tides happen when', 'the Sun, Earth and Moon are aligned (new or full Moon)', ['it is the spring season', 'the Sun and Moon pull at right angles', 'the Moon is farthest from Earth only'], 'Alignment adds the Sun’s and Moon’s pulls → greatest tidal range.'],
  ['tides', 'Neap tides, with the smallest tidal range, occur during', 'the first and third quarter Moon', ['new moon', 'full moon', 'a solar eclipse'], 'At quarter phases the Sun and Moon pull at right angles, partly cancelling.'],
  ['tides', 'The main cause of ocean tides on Earth is', 'the Moon’s gravity', ['the Sun’s heat', 'wind blowing over the ocean', 'Earth’s magnetic field'], 'Tides are caused mainly by the Moon’s gravity and, to a lesser degree, the Sun’s.'],
  // STARS
  ['stars', 'A constellation is best described as', 'a recognized pattern of stars as seen from Earth', ['a group of stars bound together by gravity', 'a cluster of planets around a star', 'a galaxy close to the Milky Way'], 'Constellation stars only appear close together from Earth; they may be very far apart in space.'],
  ['stars', 'Star X looks brighter than Star Y in the night sky. Which conclusion is valid?', 'X may be closer to Earth or more luminous — or both.', ['X is definitely more luminous than Y.', 'X is definitely hotter than Y.', 'X is definitely larger than Y.'], 'Apparent brightness depends on both luminosity and distance.'],
  ['stars', 'The color of a star mainly indicates its', 'surface temperature', ['age only', 'distance from Earth', 'number of planets'], 'Blue-white stars are hottest; red stars are cooler.'],
  // EARTH LAYERS
  ['earth_layers', 'Which layer of Earth is liquid?', 'outer core', ['inner core', 'mantle', 'crust'], 'The outer core is liquid metal; the inner core is solid due to immense pressure.'],
  ['earth_layers', 'Earth’s magnetic field is generated mainly by', 'motion of liquid metal in the outer core', ['the solid inner core spinning alone', 'magma in the crust', 'the atmosphere’s ozone'], 'Moving conductive liquid iron in the outer core creates the magnetic field.'],
  ['earth_layers', 'The correct order of Earth’s layers from the surface inward is', 'crust → mantle → outer core → inner core', ['mantle → crust → inner core → outer core', 'crust → outer core → mantle → inner core', 'inner core → outer core → mantle → crust'], 'Crust, mantle, outer core, inner core.'],
  ['earth_layers', 'The thickest layer of Earth is the', 'mantle', ['crust', 'inner core', 'outer core'], 'The mantle is about 2,900 km thick — the bulk of Earth’s volume.'],
  // PLATE BOUNDARIES
  ['plate_boundaries', 'At which boundary do plates slide past each other horizontally?', 'transform', ['divergent', 'convergent', 'subduction'], 'Transform boundaries involve sideways sliding (e.g., San Andreas Fault).'],
  ['plate_boundaries', 'Mid-ocean ridges form at', 'divergent boundaries', ['transform boundaries', 'continent–continent convergent boundaries', 'subduction zones'], 'Plates separate and new crust forms at ridges.'],
  ['plate_boundaries', 'The Himalayas formed from', 'continent–continent collision at a convergent boundary', ['a divergent boundary', 'a transform boundary', 'a hot spot under the ocean'], 'When two continental plates collide, neither subducts easily and crust folds into mountains.'],
  ['plate_boundaries', 'Ocean trenches are formed where', 'an oceanic plate subducts beneath another plate', ['two plates move apart', 'two plates slide sideways', 'a volcano collapses'], 'Subduction at convergent boundaries creates deep trenches.'],
  // EARTHQUAKES
  ['earthquakes', 'The point on Earth’s surface directly above where an earthquake starts is the', 'epicenter', ['focus', 'hypocenter', 'fault line'], 'Focus/hypocenter = underground origin; epicenter = point on the surface above it.'],
  ['earthquakes', 'Which seismic waves arrive first and can travel through liquids?', 'P waves', ['S waves', 'Love waves', 'Rayleigh waves'], 'Primary (P) waves are fastest and pass through solids and liquids.'],
  ['earthquakes', 'S waves cannot pass through Earth’s outer core. This shows that the outer core is', 'liquid', ['solid', 'gaseous', 'hollow'], 'S waves only travel through solids, so the “S-wave shadow” reveals a liquid outer core.'],
  ['earthquakes', 'Magnitude differs from intensity because magnitude measures', 'the energy released at the source', ['the damage at a specific place', 'how people felt the shaking', 'the distance to the epicenter'], 'Magnitude = size/energy; intensity = effects at a location.'],
  // ROCKS
  ['rocks', 'Rocks formed from cooled magma or lava are', 'igneous', ['sedimentary', 'metamorphic', 'fossil'], 'Igneous = “fire-formed”.'],
  ['rocks', 'A rock with visible layers and fossils is most likely', 'sedimentary', ['igneous', 'metamorphic', 'volcanic'], 'Sediments are deposited in layers and can trap organisms as fossils.'],
  ['rocks', 'Marble forms when limestone is changed by heat and pressure. Marble is therefore', 'metamorphic', ['igneous', 'sedimentary', 'extrusive'], 'Metamorphic rocks are existing rocks altered by heat, pressure or fluids — without fully melting.'],
  ['rocks', 'Granite has large crystals because it', 'cooled slowly underground', ['cooled quickly at the surface', 'was compressed from sediments', 'formed from shells'], 'Intrusive igneous rocks cool slowly → large crystals. Extrusive (e.g., basalt) cool fast → small crystals.'],
  // CONTINENTAL DRIFT
  ['cont_drift', 'Who proposed the continental drift hypothesis?', 'Alfred Wegener', ['Charles Darwin', 'Isaac Newton', 'Charles Richter'], 'Wegener proposed that continents were once joined (Pangaea) and drifted apart.'],
  ['cont_drift', 'Which is evidence for continental drift?', 'Identical fossils found on continents separated by oceans', ['Ocean water is salty', 'The Moon causes tides', 'Volcanoes erupt lava'], 'Matching fossils, rock belts, coastlines and ancient climate clues support past connection.'],
  ['cont_drift', 'The supercontinent that existed before the continents separated is called', 'Pangaea', ['Panthalassa', 'Laurasia only', 'Atlantis'], 'Wegener called the supercontinent Pangaea.'],
  // PLATE TECTONICS
  ['plate_tectonics', 'The modern theory that explains HOW continents move is', 'plate tectonics', ['continental drift', 'the big bang theory', 'uniformitarianism'], 'Wegener proposed drift; plate tectonics provides the mechanism.'],
  ['plate_tectonics', 'Subduction usually involves', 'a denser oceanic plate sinking beneath another plate', ['two plates moving apart', 'two continental plates sliding sideways', 'a plate rising above the mantle'], 'Denser oceanic lithosphere sinks into the mantle.'],
  ['plate_tectonics', 'The Philippine archipelago has many volcanoes mainly because it lies', 'along convergent (subduction) plate boundaries', ['at a divergent mid-ocean ridge', 'far from any plate boundary', 'on a stable continental shield'], 'Subduction zones around the Philippines create volcanic arcs and frequent earthquakes.'],
  // ATMOSPHERE
  ['atmosphere', 'Most weather occurs in the', 'troposphere', ['stratosphere', 'mesosphere', 'thermosphere'], 'The troposphere is the lowest layer, containing most water vapor and weather.'],
  ['atmosphere', 'The ozone layer is found mainly in the', 'stratosphere', ['troposphere', 'mesosphere', 'exosphere'], 'Ozone in the stratosphere absorbs harmful UV radiation.'],
  ['atmosphere', 'Most meteors burn up in the', 'mesosphere', ['troposphere', 'stratosphere', 'exosphere'], 'Meteors burn up in the mesosphere.'],
  ['atmosphere', 'Auroras occur in the', 'thermosphere', ['troposphere', 'stratosphere', 'mesosphere'], 'The thermosphere is the ionized region where auroras form.'],
  ['atmosphere', 'The outermost layer of the atmosphere, which merges into space, is the', 'exosphere', ['thermosphere', 'ionosphere', 'mesosphere'], 'Exosphere = outermost layer.'],
  ['atmosphere', 'The most abundant gas in Earth’s atmosphere is', 'nitrogen', ['oxygen', 'carbon dioxide', 'argon'], 'Air is about 78% nitrogen and 21% oxygen.'],
  // WEATHER
  ['weather', 'An anemometer measures', 'wind speed', ['wind direction', 'air pressure', 'humidity'], 'Anemometer = speed; wind vane = direction.'],
  ['weather', 'Which instrument measures air pressure?', 'barometer', ['hygrometer', 'thermometer', 'rain gauge'], 'Barometer → pressure.'],
  ['weather', 'A hygrometer measures', 'humidity', ['rainfall', 'temperature', 'wind direction'], 'Hygrometer → moisture in the air.'],
  ['weather', 'Tropical cyclones (typhoons) form over', 'warm ocean water around a low-pressure center', ['cold land areas with high pressure', 'deserts during summer', 'polar ice sheets'], 'Warm ocean water fuels typhoons, which rotate around a low-pressure eye.'],
  ['weather', 'Thunderstorms are associated with which cloud type?', 'cumulonimbus', ['cirrus', 'stratus', 'altostratus'], 'Tall cumulonimbus clouds produce thunder, lightning and heavy rain.'],
  ['weather', 'A wind vane is used to determine', 'wind direction', ['wind speed', 'rainfall amount', 'air pressure'], 'Wind vane → direction.'],

  // ORGANIZATION
  ['organization', 'Which shows the correct order from simplest to most complex?', 'cell → tissue → organ → organ system → organism', ['tissue → cell → organ → organism → organ system', 'cell → organ → tissue → organ system → organism', 'organism → organ system → organ → tissue → cell'], 'Cells form tissues, tissues form organs, organs form systems.'],
  ['organization', 'A group of the same species living in one area is a', 'population', ['community', 'ecosystem', 'biosphere'], 'Population = one species; community = several populations.'],
  ['organization', 'The heart is an example of a(n)', 'organ', ['tissue', 'cell', 'organ system'], 'Heart = organ; cardiac muscle = tissue; circulatory system = organ system.'],
  ['organization', 'All the populations plus the nonliving factors in an area make up a(n)', 'ecosystem', ['community', 'population', 'organism'], 'Ecosystem = community + abiotic environment.'],
  // CELL
  ['cell', 'Which organelle assembles proteins?', 'ribosome', ['mitochondrion', 'lysosome', 'vacuole'], 'Ribosomes build proteins.'],
  ['cell', 'Which organelle produces most of the cell’s ATP?', 'mitochondrion', ['ribosome', 'Golgi apparatus', 'nucleus'], 'Mitochondria carry out cellular respiration.'],
  ['cell', 'Which structure is found in plant cells but NOT in animal cells?', 'cell wall', ['cell membrane', 'mitochondrion', 'ribosome'], 'Plant cells have cell walls and chloroplasts; animal cells do not.'],
  ['cell', 'Prokaryotic cells differ from eukaryotic cells because prokaryotes', 'lack a membrane-bound nucleus', ['have no DNA', 'have no cell membrane', 'are always multicellular'], 'Prokaryotes (bacteria) have DNA but no nucleus.'],
  ['cell', 'Which organelle modifies, sorts and packages proteins?', 'Golgi apparatus', ['lysosome', 'smooth ER', 'centriole'], 'The Golgi apparatus packages and ships proteins.'],
  ['cell', 'Lysosomes are known for', 'digesting wastes and worn-out cell parts', ['photosynthesis', 'storing DNA', 'making ribosomes'], 'Lysosomes contain digestive enzymes.'],
  // BLOOD
  ['blood', 'A person with type A blood has', 'A antigens on red cells and anti-B antibodies in plasma', ['B antigens and anti-A antibodies', 'no antigens and both antibodies', 'both antigens and no antibodies'], 'Type A: A antigen, anti-B antibody.'],
  ['blood', 'Which blood type has neither A nor B antigens?', 'O', ['AB', 'A', 'B'], 'Type O has no A/B antigens but has both anti-A and anti-B antibodies.'],
  ['blood', 'Which blood type is the universal RECIPIENT for red blood cells?', 'AB+', ['O−', 'A+', 'B−'], 'AB+ has no anti-A, anti-B or anti-Rh antibodies to attack donor red cells.'],
  ['blood', 'Which blood type is the universal DONOR for red blood cells?', 'O−', ['AB+', 'A−', 'B+'], 'O− red cells carry no A, B or Rh antigens.'],
  ['blood', 'A person with type B blood can safely receive red blood cells from', 'types B and O', ['types A and AB', 'type AB only', 'any type'], 'Type B plasma has anti-A antibodies, so A and AB red cells are rejected.'],
  // CELL CYCLE
  ['cell_cycle', 'DNA is replicated during which phase?', 'S phase', ['G1 phase', 'G2 phase', 'M phase'], 'S = Synthesis of DNA.'],
  ['cell_cycle', 'Interphase consists of', 'G1, S and G2', ['prophase, metaphase, anaphase', 'mitosis and cytokinesis', 'G1 and M only'], 'Interphase = G1, S, G2. M phase = mitosis + cytokinesis.'],
  ['cell_cycle', 'Cytokinesis is the', 'division of the cytoplasm', ['replication of DNA', 'condensing of chromosomes', 'formation of gametes'], 'Cytokinesis splits the cytoplasm after nuclear division.'],
  // MITOSIS
  ['mitosis', 'In which phase of mitosis do chromosomes line up at the cell’s equator?', 'metaphase', ['prophase', 'anaphase', 'telophase'], 'Metaphase = Middle.'],
  ['mitosis', 'Sister chromatids separate and move to opposite poles during', 'anaphase', ['metaphase', 'telophase', 'prophase'], 'Anaphase = Apart.'],
  ['mitosis', 'Mitosis results in', 'two genetically identical diploid cells', ['four haploid cells', 'two haploid cells', 'four identical diploid cells'], 'Mitosis keeps the chromosome number the same.'],
  ['mitosis', 'A human skin cell with 46 chromosomes divides by mitosis. Each daughter cell has', '46 chromosomes', ['23 chromosomes', '92 chromosomes', '12 chromosomes'], 'Mitosis preserves the chromosome number.'],
  // MEIOSIS
  ['meiosis', 'Crossing over occurs during', 'prophase I', ['metaphase II', 'anaphase I', 'telophase II'], 'Homologous chromosomes pair and exchange segments in prophase I.'],
  ['meiosis', 'Meiosis of one diploid cell typically produces', 'four haploid cells', ['two diploid cells', 'two haploid cells', 'four diploid cells'], 'Two divisions → four haploid products.'],
  ['meiosis', 'Homologous chromosomes separate during', 'meiosis I', ['meiosis II', 'mitosis', 'interphase'], 'Meiosis I: homologues separate. Meiosis II: sister chromatids separate.'],
  ['meiosis', 'A human egg cell has how many chromosomes?', '23', ['46', '92', '12'], 'Gametes are haploid: 46 ÷ 2 = 23.'],
  // HORMONES
  ['hormones', 'Which hormone mainly maintains the uterine lining for pregnancy?', 'progesterone', ['testosterone', 'insulin', 'adrenaline'], 'Progesterone supports the uterine lining.'],
  ['hormones', 'Testosterone is produced mainly in the', 'testes', ['ovaries', 'thyroid', 'pancreas'], 'Testes make testosterone, which supports male development and sperm production.'],
  ['hormones', 'FSH and LH are released by the', 'pituitary gland', ['adrenal gland', 'pancreas', 'thymus'], 'The pituitary secretes FSH and LH to regulate the gonads.'],
  ['hormones', 'Which hormone is mainly responsible for female secondary sex characteristics?', 'estrogen', ['testosterone', 'progesterone', 'glucagon'], 'Estrogen supports female reproductive development.'],
  // ACIDS
  ['acids', 'A solution with pH 3 is', 'acidic', ['basic', 'neutral', 'a salt'], 'pH below 7 = acidic.'],
  ['acids', 'The reaction of an acid with a base produces', 'salt and water', ['only hydrogen gas', 'oxygen and water', 'a stronger acid'], 'Neutralization: acid + base → salt + water.'],
  ['acids', 'A “strong acid” is one that', 'ionizes almost completely in water', ['is highly concentrated', 'has a pH of exactly 0', 'cannot be diluted'], 'Strength = degree of ionization; concentration is separate.'],
  ['acids', 'Blue litmus paper turns red in', 'an acid', ['a base', 'pure water', 'a salt solution only'], 'Acids turn blue litmus red.'],
  // GENETICS
  ['genetics', 'An organism with genotype Tt is', 'heterozygous', ['homozygous dominant', 'homozygous recessive', 'haploid'], 'Two different alleles = heterozygous.'],
  ['genetics', 'The observable trait of an organism is its', 'phenotype', ['genotype', 'allele', 'karyotype'], 'Phenotype = what you see; genotype = allele combination.'],
  ['genetics', 'Alternative versions of a gene are called', 'alleles', ['chromosomes', 'genomes', 'codons'], 'Alleles are different versions of the same gene.'],
  ['genetics', 'In DNA, adenine pairs with', 'thymine', ['uracil', 'guanine', 'cytosine'], 'DNA: A–T, C–G. RNA uses U instead of T.'],
  // TAXONOMY
  ['taxonomy', 'Which taxonomic rank comes immediately before species?', 'genus', ['family', 'order', 'class'], '… Family → Genus → Species.'],
  ['taxonomy', 'Which binomial name is written correctly?', '<i>Homo sapiens</i>', ['<i>homo Sapiens</i>', '<i>Homo Sapiens</i>', '<i>HOMO sapiens</i>'], 'Genus capitalized, species lowercase, both italicized.'],
  ['taxonomy', 'The broadest (largest) taxonomic rank is', 'domain', ['kingdom', 'species', 'phylum'], 'Domain → Kingdom → Phylum → Class → Order → Family → Genus → Species.'],
  ['taxonomy', 'Which rank comes right after kingdom?', 'phylum', ['class', 'order', 'family'], 'Kingdom → Phylum → Class.'],
  // TROPISM
  ['tropism', 'A plant stem bending toward a window shows', 'positive phototropism', ['negative gravitropism only', 'thigmotropism', 'hydrotropism'], 'Photo = light; growth toward = positive.'],
  ['tropism', 'Roots growing downward in response to gravity show', 'positive gravitropism', ['negative phototropism', 'thigmotropism', 'chemotropism'], 'Gravi/geo = gravity; roots grow toward it.'],
  ['tropism', 'A vine coiling around a stick is an example of', 'thigmotropism', ['phototropism', 'hydrotropism', 'gravitropism'], 'Thigmo = touch.'],
  ['tropism', 'Roots growing toward a source of water show', 'hydrotropism', ['phototropism', 'thigmotropism', 'heliotropism'], 'Hydro = water.'],
  // ANIMALS / OCEAN
  ['animals_ocean', 'The main producers in ocean ecosystems are', 'phytoplankton', ['zooplankton', 'sharks', 'decomposing bacteria only'], 'Phytoplankton photosynthesize and form the base of marine food webs.'],
  ['animals_ocean', 'Which statement about ecosystems is correct?', 'Energy flows through food webs while matter is recycled.', ['Matter flows one way while energy is recycled.', 'Both energy and matter are recycled.', 'Neither energy nor matter moves between organisms.'], 'Energy is lost as heat at each level; nutrients are recycled by decomposers.'],
  ['animals_ocean', 'Which animal is an invertebrate?', 'jellyfish', ['shark', 'dolphin', 'sea turtle'], 'Jellyfish have no backbone.'],
  ['animals_ocean', 'Animals are best described as', 'multicellular heterotrophs', ['unicellular autotrophs', 'multicellular autotrophs', 'prokaryotic decomposers'], 'Animals are multicellular and must eat other organisms.'],
  // NATURAL SELECTION
  ['natural_selection', 'Which is required for natural selection to occur?', 'heritable variation among individuals', ['individuals changing because they need to', 'all individuals being identical', 'no competition for resources'], 'Selection acts on inherited variation that affects reproductive success.'],
  ['natural_selection', 'Which statement about evolution by natural selection is correct?', 'Populations, not individuals, evolve over generations.', ['An individual evolves during its lifetime to survive.', 'Organisms develop traits because they need them.', 'Acquired traits like big muscles are inherited.'], 'Traits become more common in a population across generations.'],
  ['natural_selection', 'Bacteria becoming resistant to antibiotics over time is an example of', 'natural selection', ['spontaneous generation', 'inheritance of acquired traits', 'artificial pollination'], 'Resistant variants survive and reproduce, so resistance becomes common.'],
  ['natural_selection', '“Fitness” in evolution refers to an organism’s', 'ability to survive and reproduce', ['physical strength', 'size', 'speed only'], 'Fitness = reproductive success.'],
  // BODY SYSTEMS
  ['body_systems', 'Which system is mainly responsible for gas exchange?', 'respiratory', ['circulatory', 'digestive', 'urinary'], 'Lungs exchange O₂ and CO₂.'],
  ['body_systems', 'The kidneys belong to the', 'urinary (excretory) system', ['digestive system', 'endocrine system', 'respiratory system'], 'Kidneys filter wastes and regulate fluid balance.'],
  ['body_systems', 'Which system protects the body using skin, hair and nails?', 'integumentary', ['skeletal', 'immune', 'nervous'], 'Integumentary system = skin and its structures.'],
  ['body_systems', 'Which two systems coordinate body activities?', 'nervous and endocrine', ['digestive and urinary', 'skeletal and muscular', 'respiratory and circulatory'], 'Nerves send fast signals; hormones send slower chemical signals.'],
  ['body_systems', 'Keeping a stable internal environment is called', 'homeostasis', ['metabolism', 'osmosis', 'respiration'], 'Body systems work together to maintain homeostasis.'],

  // ATOMIC
  ['atomic', 'Which subatomic particle has no charge?', 'neutron', ['proton', 'electron', 'positron'], 'Proton +1, neutron 0, electron −1.'],
  ['atomic', 'Rutherford’s gold foil experiment showed that atoms have', 'a small, dense, positive nucleus', ['electrons in fixed circular orbits', 'no internal structure', 'negative charge spread evenly'], 'Most alpha particles passed through, but a few bounced back — evidence for a dense nucleus.'],
  ['atomic', 'Which scientist proposed the “plum pudding” model?', 'J.J. Thomson', ['John Dalton', 'Niels Bohr', 'Ernest Rutherford'], 'Thomson discovered the electron and pictured it embedded in positive matter.'],
  ['atomic', 'Bohr’s model described electrons as', 'moving in fixed energy levels around the nucleus', ['spread through a positive sphere', 'indivisible solid spheres', 'located inside the nucleus'], 'Bohr: electrons occupy specific energy levels.'],
  ['atomic', 'Isotopes of an element have the same number of', 'protons', ['neutrons', 'mass number', 'nucleons'], 'Isotopes differ in neutrons, so mass numbers differ.'],
  // PERIODIC
  ['periodic', 'Elements are arranged in the modern periodic table by increasing', 'atomic number', ['atomic mass', 'number of neutrons', 'density'], 'Atomic number determines position.'],
  ['periodic', 'Which group contains the noble gases?', 'Group 18', ['Group 1', 'Group 2', 'Group 17'], 'Noble gases (He, Ne, Ar…) are in Group 18 and are unreactive.'],
  ['periodic', 'Which element is a halogen?', 'chlorine', ['sodium', 'neon', 'calcium'], 'Halogens are Group 17: F, Cl, Br, I.'],
  ['periodic', 'Rows of the periodic table are called', 'periods', ['groups', 'families', 'blocks'], 'Rows = periods; columns = groups/families.'],
  ['periodic', 'Which property is typical of metals?', 'good conductors of electricity', ['brittle when solid', 'poor conductors of heat', 'usually gases at room temperature'], 'Metals conduct and are malleable and ductile.'],
  ['periodic', 'Sodium and potassium are very reactive. They belong to the', 'alkali metals (Group 1)', ['noble gases', 'halogens', 'transition metals'], 'Group 1 = alkali metals.'],
  // MATTER PHASES
  ['matter_phases', 'The change from solid directly to gas is', 'sublimation', ['deposition', 'evaporation', 'condensation'], 'Sublimation: solid → gas (e.g., dry ice). Deposition is the reverse.'],
  ['matter_phases', 'Which state has a fixed volume but takes the shape of its container?', 'liquid', ['solid', 'gas', 'plasma'], 'Liquids keep their volume but flow to fit containers.'],
  ['matter_phases', 'While ice is melting at 0 °C, its temperature', 'stays constant', ['rises steadily', 'drops', 'rises then drops'], 'Energy goes into changing particle arrangement, not raising temperature.'],
  ['matter_phases', 'Plasma is best described as', 'an ionized gas', ['a very cold liquid', 'a dense solid', 'a mixture of solids and liquids'], 'Plasma contains charged particles (e.g., lightning, the Sun).'],
  ['matter_phases', 'Water vapor forming droplets on a cold glass is', 'condensation', ['evaporation', 'sublimation', 'freezing'], 'Gas → liquid = condensation.'],
  // MIXTURES
  ['mixtures', 'Which is a compound?', 'water (H₂O)', ['air', 'salt water', 'brass'], 'A compound has elements chemically combined in a fixed ratio.'],
  ['mixtures', 'Which method best separates sand from water?', 'filtration', ['distillation', 'chromatography', 'magnetism'], 'Filtration removes insoluble solids.'],
  ['mixtures', 'Which method separates liquids with different boiling points?', 'distillation', ['filtration', 'decantation', 'sifting'], 'Distillation uses differences in boiling points.'],
  ['mixtures', 'Separating ink pigments on paper uses', 'chromatography', ['distillation', 'filtration', 'evaporation'], 'Pigments travel different distances depending on affinity.'],
  ['mixtures', 'Air is classified as a', 'homogeneous mixture', ['compound', 'heterogeneous mixture', 'element'], 'Air’s gases are evenly mixed but not chemically bonded.'],
  ['mixtures', 'Halo-halo is an example of a', 'heterogeneous mixture', ['homogeneous mixture', 'compound', 'solution'], 'You can see the different components.'],
  // SOLUTIONS & VOLUME
  ['solutions_volume', 'In sugar dissolved in water, the water is the', 'solvent', ['solute', 'precipitate', 'suspension'], 'The solvent does the dissolving; the solute (sugar) dissolves.'],
  ['solutions_volume', 'When reading a graduated cylinder of water, you should read', 'the bottom of the meniscus at eye level', ['the top of the meniscus from above', 'the highest point of the liquid', 'from below the cylinder'], 'Read the bottom of the curve at eye level to avoid parallax.'],
  ['solutions_volume', 'Which glassware delivers a precise, variable volume during a titration?', 'burette', ['beaker', 'Erlenmeyer flask', 'test tube'], 'Burettes deliver measured volumes precisely.'],
  ['solutions_volume', 'Which is a solution?', 'vinegar', ['muddy water', 'oil and water', 'sand and gravel'], 'Vinegar is acetic acid uniformly dissolved in water.'],
  // KMT
  ['kmt', 'According to kinetic molecular theory, gas pressure results from', 'gas particles colliding with container walls', ['gas particles attracting each other', 'the weight of the container', 'particles being at rest'], 'Pressure = collisions with walls.'],
  ['kmt', 'Temperature is a measure of the particles’', 'average kinetic energy', ['total mass', 'potential energy only', 'number of collisions per day'], 'Higher temperature = faster average motion.'],
  ['kmt', 'Real gases behave LEAST like ideal gases at', 'high pressure and low temperature', ['low pressure and high temperature', 'room conditions', 'high temperature only'], 'Particles are close together and slow, so volume and attractions matter.'],
  ['kmt', 'A sealed can is heated (volume constant). The pressure inside', 'increases', ['decreases', 'stays the same', 'drops to zero'], 'Faster particles hit the walls harder and more often.'],
  // THERMO (conceptual)
  ['thermo', 'A reaction with ΔH = −250 kJ is', 'exothermic', ['endothermic', 'at equilibrium', 'nonspontaneous by definition'], 'Negative ΔH = heat released = exothermic.'],
  ['thermo', 'Hess’s law states that the total enthalpy change of a reaction', 'is the same regardless of the pathway', ['depends on the number of steps', 'is always zero', 'equals the activation energy'], 'Enthalpy is a state function.'],
  ['thermo', 'Ice melting in your hand is', 'endothermic, because the ice absorbs heat', ['exothermic, because the ice releases heat', 'neither endothermic nor exothermic', 'a chemical change'], 'Melting absorbs energy (ΔH > 0).'],
  // REACTIONS
  ['reactions', 'A + B → AB is a', 'synthesis reaction', ['decomposition reaction', 'single replacement', 'double replacement'], 'Two reactants combine into one product.'],
  ['reactions', '2H₂O → 2H₂ + O₂ is a', 'decomposition reaction', ['synthesis reaction', 'combustion', 'double replacement'], 'One compound breaks into simpler substances.'],
  ['reactions', 'Complete combustion of a hydrocarbon produces', 'carbon dioxide and water', ['carbon monoxide and hydrogen', 'oxygen and water', 'carbon and hydrogen'], 'CₓHᵧ + O₂ → CO₂ + H₂O.'],
  ['reactions', 'When balancing a chemical equation, you may change only the', 'coefficients', ['subscripts', 'chemical symbols', 'charges of ions'], 'Changing subscripts would change the substance.'],
  ['reactions', 'Zn + CuSO₄ → ZnSO₄ + Cu is a', 'single replacement reaction', ['double replacement', 'synthesis', 'decomposition'], 'One element replaces another in a compound.'],
  ['reactions', 'AgNO₃ + NaCl → AgCl + NaNO₃ is a', 'double replacement reaction', ['single replacement', 'synthesis', 'combustion'], 'The cations swap partners.'],
  ['reactions', 'Which is a sign of a chemical change?', 'a gas is produced and a new substance forms', ['ice melts into water', 'sugar dissolves in water', 'a glass breaks'], 'Chemical changes produce new substances.'],
  // BONDING
  ['bonding', 'Sodium chloride (NaCl) is held together by', 'ionic bonds', ['covalent bonds', 'metallic bonds', 'hydrogen bonds'], 'Metal + nonmetal → electron transfer → ionic bond.'],
  ['bonding', 'In a covalent bond, atoms', 'share electron pairs', ['transfer electrons completely', 'share protons', 'lose all valence electrons'], 'Covalent = shared electrons, usually between nonmetals.'],
  ['bonding', 'CO₂ has polar C=O bonds but is a nonpolar molecule because', 'its linear symmetric shape cancels the dipoles', ['carbon has no electrons', 'oxygen is a metal', 'it has no bonds'], 'Symmetry cancels bond dipoles.'],
  ['bonding', 'Water is a polar molecule mainly because', 'it has a bent shape with polar O–H bonds', ['it is linear', 'it contains ionic bonds', 'hydrogen is more electronegative than oxygen'], 'The bent shape keeps the dipoles from cancelling.'],
  ['bonding', 'Which pair would most likely form an ionic compound?', 'magnesium and oxygen', ['carbon and oxygen', 'nitrogen and hydrogen', 'chlorine and chlorine'], 'Metal + nonmetal → ionic.'],
  // SOLUBILITY
  ['solubility', 'A solution that holds the maximum solute possible at a given temperature is', 'saturated', ['unsaturated', 'dilute', 'supersaturated'], 'Saturated = at maximum solubility.'],
  ['solubility', 'As water temperature rises, the solubility of most gases', 'decreases', ['increases', 'stays the same', 'becomes infinite'], 'Warm soda goes flat faster; gases are less soluble when warm.'],
  ['solubility', 'As temperature rises, the solubility of most solid solutes', 'increases', ['decreases', 'is unaffected', 'drops to zero'], 'More sugar dissolves in hot water.'],

  // VECTORS
  ['vectors', 'Which is a vector quantity?', 'velocity', ['speed', 'mass', 'temperature'], 'Velocity has magnitude AND direction.'],
  ['vectors', 'Which is a scalar quantity?', 'distance', ['displacement', 'force', 'acceleration'], 'Distance has magnitude only.'],
  ['vectors', 'A runner completes one full lap of a 400 m oval track. The displacement is', '0 m', ['400 m', '200 m', '800 m'], 'Same start and finish → zero displacement, though distance = 400 m.'],
  // CIRCULAR
  ['circular', 'An object moving in a circle at constant speed', 'is accelerating toward the center', ['has zero acceleration', 'accelerates away from the center', 'has constant velocity'], 'Direction changes, so velocity changes → centripetal acceleration.'],
  ['circular', 'For a car turning on a flat road, the centripetal force is provided by', 'friction between tires and road', ['the engine', 'air resistance', 'the car’s weight alone'], 'Centripetal force is not a new force; here friction supplies it.'],
  ['circular', 'For the Moon orbiting Earth, the centripetal force is provided by', 'gravity', ['tension', 'friction', 'magnetism'], 'Gravity keeps the Moon in its curved path.'],
  // HEAT
  ['heat', 'Heat from the Sun reaches Earth mainly by', 'radiation', ['conduction', 'convection', 'induction'], 'Radiation needs no medium and travels through space.'],
  ['heat', 'Warm air rising and cool air sinking in a room is', 'convection', ['conduction', 'radiation', 'insulation'], 'Convection = bulk movement of a fluid.'],
  ['heat', 'A metal spoon gets hot in a cup of hot soup by', 'conduction', ['convection', 'radiation', 'evaporation'], 'Direct contact transfers energy particle to particle.'],
  ['heat', 'Which statement is correct?', 'Heat is energy transferred because of a temperature difference.', ['Heat and temperature mean the same thing.', 'Temperature is the total energy of an object.', 'Cold flows from a cold object to a hot one.'], 'Heat flows from hot to cold; temperature measures average KE.'],
  // ELECTRICITY concept
  ['electricity', 'In a series circuit, if one bulb burns out,', 'all the bulbs go out', ['only that bulb goes out', 'the other bulbs get brighter', 'the current increases'], 'A series circuit has only one path.'],
  ['electricity', 'In a parallel circuit, every branch has the same', 'voltage', ['current', 'resistance', 'power'], 'Parallel: same voltage across each branch.'],
  ['electricity', 'The unit of electrical resistance is the', 'ohm', ['ampere', 'volt', 'watt'], 'Ω = ohm; A = current; V = voltage; W = power.'],
  // MOMENTUM concept
  ['momentum', 'When a gun fires a bullet forward, the gun recoils backward because', 'total momentum is conserved', ['energy is destroyed', 'the bullet has no momentum', 'gravity pushes the gun'], 'Momentum before (0) = momentum after; the gun gets equal and opposite momentum.'],
  ['momentum', 'Airbags reduce injury by', 'increasing the time over which momentum changes', ['decreasing the change in momentum', 'increasing the force on the passenger', 'eliminating inertia'], 'Impulse FΔt = Δp: larger Δt → smaller F.'],
  // NEWTON concept
  ['newton', 'A passenger lurches forward when a jeepney suddenly stops. This illustrates', 'inertia (Newton’s first law)', ['action–reaction (third law)', 'F = ma (second law)', 'universal gravitation'], 'The body tends to keep moving.'],
  ['newton', 'When you push on a wall, the wall pushes back on you with', 'an equal and opposite force', ['a smaller force', 'a larger force', 'no force'], 'Newton’s third law: forces come in pairs on different objects.'],
  ['newton', 'The same net force is applied to a 2 kg cart and a 4 kg cart. The 4 kg cart’s acceleration is', 'half as large', ['twice as large', 'the same', 'four times as large'], 'a = F/m; double the mass → half the acceleration.'],
  // GRAVITATION concept
  ['gravitation', 'An astronaut’s mass on the Moon compared with Earth is', 'the same', ['one-sixth', 'six times larger', 'zero'], 'Mass is constant; weight changes with g.'],
  ['gravitation', 'The gravitational force between two objects depends on', 'their masses and the distance between them', ['only their volumes', 'only their speeds', 'their temperatures'], 'F = Gm₁m₂/r².'],
  // LIGHT
  ['light', 'Which electromagnetic wave has the highest frequency?', 'gamma rays', ['radio waves', 'visible light', 'infrared'], 'Radio → microwave → IR → visible → UV → X-ray → gamma.'],
  ['light', 'Which electromagnetic wave has the longest wavelength?', 'radio waves', ['gamma rays', 'ultraviolet', 'X-rays'], 'Lowest frequency = longest wavelength.'],
  ['light', 'Light bending as it passes from air into water is', 'refraction', ['reflection', 'diffraction', 'absorption'], 'Refraction: change in speed and direction between media.'],
  ['light', 'A light ray hits a mirror at 35° to the normal. The angle of reflection is', '35°', ['55°', '70°', '145°'], 'Angle of incidence = angle of reflection.'],
  ['light', 'Unlike sound, electromagnetic waves', 'can travel through a vacuum', ['need a medium', 'are always visible', 'travel slower than sound'], 'EM waves need no medium.'],
  ['light', 'Which EM wave is used in TV remote controls and felt as heat?', 'infrared', ['ultraviolet', 'gamma', 'X-ray'], 'Infrared is associated with heat.'],
  // UNITS
  ['units', 'What is the SI base unit of mass?', 'kilogram', ['gram', 'newton', 'pound'], 'SI base: m, kg, s, K, A, mol, cd.'],
  ['units', 'The SI unit of temperature is the', 'kelvin', ['degree Celsius', 'degree Fahrenheit', 'joule'], 'Kelvin (K) is the SI temperature unit.'],
  ['units', 'The SI unit of force is the', 'newton', ['joule', 'watt', 'pascal'], '1 N = 1 kg·m/s².'],
  ['units', 'The SI unit of energy and work is the', 'joule', ['watt', 'newton', 'volt'], 'J = N·m.'],
  // LINEAR MOTION concept
  ['linear_motion', 'A car’s velocity changes from 10 m/s to 30 m/s. This change per unit time is its', 'acceleration', ['displacement', 'speed', 'momentum'], 'Acceleration = Δv/Δt.'],
  ['linear_motion', 'On a distance–time graph, a horizontal line means the object is', 'at rest', ['moving at constant speed', 'accelerating', 'decelerating'], 'Distance not changing = not moving.'],
  // PROJECTILE concept
  ['projectile', 'A ball is thrown horizontally from a cliff. Ignoring air resistance, its horizontal velocity', 'stays constant', ['increases', 'decreases to zero', 'doubles every second'], 'Gravity only acts vertically.'],
  ['projectile', 'At the highest point of a ball thrown straight up, its velocity is', 'zero, but its acceleration is still 9.8 m/s² downward', ['zero and its acceleration is zero', 'maximum', 'equal to g upward'], 'Gravity never switches off.'],
  ['projectile', 'Ignoring air resistance, a heavy ball and a light ball dropped together', 'hit the ground at the same time', ['heavy ball lands first', 'light ball lands first', 'it depends on color'], 'All objects in free fall have the same acceleration g.'],
  // WORK concept
  ['work_energy', 'A waiter carries a tray horizontally at constant speed. The work done by the upward lifting force on the tray is', 'zero', ['positive', 'negative', 'equal to the tray’s weight'], 'Force ⟂ displacement → W = Fd cos90° = 0.'],
  ['work_energy', 'As a ball falls freely, its', 'potential energy turns into kinetic energy', ['kinetic energy turns into potential energy', 'total energy increases', 'mass decreases'], 'Energy changes form but total is conserved.'],
  ['electron_config', 'The maximum number of electrons in the n = 2 shell is', '8', ['2', '18', '32'], 'Capacity = 2n² = 2(2)² = 8.'],
  ['electron_config', 'Valence electrons are', 'electrons in the outermost shell', ['electrons in the nucleus', 'the innermost electrons', 'shared protons'], 'Valence electrons determine bonding.'],
  ['gas_laws', 'Boyle’s law relates', 'pressure and volume at constant temperature', ['volume and temperature at constant pressure', 'pressure and temperature at constant volume', 'moles and mass'], 'Boyle: P₁V₁ = P₂V₂.'],
  ['gas_laws', 'Charles’s law states that at constant pressure, gas volume is', 'directly proportional to Kelvin temperature', ['inversely proportional to temperature', 'independent of temperature', 'proportional to Celsius temperature'], 'V/T constant, with T in kelvin.'],
];
