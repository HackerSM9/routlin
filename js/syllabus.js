// ========================================
// JEE SYLLABUS DATA (Class 11 + 12 • Physics, Chemistry, Mathematics)
// Chapters → Topics → Sub-topics for fine-grained tracking.
// Weight = approx. share of JEE Main marks (per chapter, %)
// adv   = importance for JEE Advanced (high | med | low)
// ========================================

export const SUBJECTS = [
    { id: 'phy',  name: 'Physics',     short: 'PHY',  color: '#2196F3', icon: '⚛️' },
    { id: 'chem', name: 'Chemistry',   short: 'CHEM', color: '#00BCD4', icon: '🧪' },
    { id: 'math', name: 'Mathematics', short: 'MATH', color: '#7C4DFF', icon: '📐' }
];

// Chapter builder: [name, weight, advPriority, [[topicName, [subtopics...]], ...]]
const ch = (name, weight, adv, topics) => ({
    name,
    weight,
    adv,
    topics: topics.map(([tname, subs]) => ({ name: tname, subs: subs || [] }))
});

const RAW = {
    // ==================== PHYSICS 11 ====================
    phy: {
        11: [
            ch('Physics, Measurement & Dimensions', 2, 'med', [
                ['Units & measurement', ['SI base & derived units', 'Prefixes & practical units', 'Measurement systems (CGS, FPS, MKS, SI)']],
                ['Dimensions & dimensional analysis', ['Dimensional formulae of common quantities', 'Uses & limitations of dimensional analysis', 'Dimensional consistency checks']],
                ['Errors & significant figures', ['Absolute, relative & percentage errors', 'Error propagation in sums/products', 'Significant figures & rounding']],
                ['Vectors & scalars (basics)', ['Vector addition & resolution', 'Scalar & vector product (intro)', 'Unit & null vectors']]
            ]),
            ch('Kinematics', 5, 'high', [
                ['Motion in one dimension', ['Displacement, velocity & acceleration', 'x-t, v-t and a-t graphs', 'Motion under gravity (free fall)']],
                ['Motion in two dimensions', ['Projectile motion (horizontal & oblique)', 'Projectile on an inclined plane', 'Relative velocity & river-boat / rain-man problems']],
                ['Uniform circular motion', ['Angular displacement, velocity & acceleration', 'Centripetal acceleration & force', 'Problems on circular tracks']],
                ['Calculus in kinematics (Adv)', ['Differentiation & integration of motion graphs', 'Variable acceleration problems', 'Non-uniform acceleration motion']]
            ]),
            ch('Laws of Motion', 4, 'high', [
                ['Newton\'s laws & free body diagrams', ['First, second & third laws', 'Free body diagrams & constraint relations', 'Pulley, wedge & spring systems']],
                ['Friction', ['Static, limiting & kinetic friction', 'Angle of repose & angle of friction', 'Friction on inclined planes & rolling basics']],
                ['Dynamics of circular motion', ['Banking of roads & tracks', 'Conical pendulum', 'Motion in a vertical circle']],
                ['Pseudo forces & non-inertial frames', ['Pseudo force applications', 'Accelerating lift problems']]
            ]),
            ch('Work, Energy & Power', 4, 'high', [
                ['Work & work-energy theorem', ['Work by constant & variable forces', 'Work done by friction & gravity', 'Work-energy theorem applications']],
                ['Potential energy & conservative forces', ['Conservative & non-conservative forces', 'F = -dU/dx relation', 'Equilibrium from potential energy curve']],
                ['Collisions', ['Elastic & inelastic collisions (1D)', 'Coefficient of restitution', 'Oblique & 2D collisions']],
                ['Power & efficiency', ['Instantaneous & average power', 'Efficiency of machines']]
            ]),
            ch('Rotational Motion', 5, 'high', [
                ['Moment of inertia', ['MI of standard bodies', 'Parallel & perpendicular axis theorems', 'Radius of gyration']],
                ['Torque & angular momentum', ['Torque & angular impulse', 'Conservation of angular momentum', 'Gyroscopic motion basics']],
                ['Rolling motion', ['Rolling without slipping', 'Acceleration of bodies on inclines', 'Kinetic energy in rolling']],
                ['Rigid body equilibrium & toppling', ['Conditions of equilibrium', 'Toppling on inclined/rough surfaces']]
            ]),
            ch('Gravitation', 3, 'med', [
                ['Kepler\'s laws & universal law of gravitation', ['Kepler\'s three laws', 'Gravitational field & potential', 'Relation between g and G']],
                ['Satellite motion', ['Orbital velocity & time period', 'Energy of a satellite', 'Geostationary & polar satellites']],
                ['Escape velocity & variation of g', ['Escape velocity derivation', 'Variation of g with height & depth', 'Weightlessness in orbit']]
            ]),
            ch('Properties of Solids & Liquids', 4, 'med', [
                ['Elasticity', ['Stress, strain & Hooke\'s law', 'Young\'s, bulk & shear moduli', 'Elastic potential energy & Poisson\'s ratio']],
                ['Fluid statics', ['Pressure in a fluid & Pascal\'s law', 'Buoyancy & Archimedes\' principle', 'Floatation & equilibrium of floating bodies']],
                ['Fluid dynamics', ['Equation of continuity', 'Bernoulli\'s theorem & applications', 'Venturimeter, pitot tube & Torricelli\'s law']],
                ['Viscosity & surface tension', ['Stokes\' law & terminal velocity', 'Surface energy & excess pressure', 'Capillarity & contact angle']]
            ]),
            ch('Thermodynamics', 5, 'high', [
                ['Thermal expansion & calorimetry', ['Expansion of solids, liquids & gases', 'Heat capacity & specific heat', 'Latent heat & calorimetry']],
                ['Heat transfer', ['Conduction & thermal conductivity', 'Newton\'s law of cooling', 'Black body radiation & Stefan\'s law']],
                ['Laws of thermodynamics', ['Isothermal, adiabatic, isobaric & isochoric processes', 'PV diagrams & work done', 'First law & internal energy']],
                ['Cycles & Carnot engine', ['Efficiency of heat engines', 'Refrigerators & heat pumps', 'Second law & entropy basics']]
            ]),
            ch('Kinetic Theory of Gases', 3, 'med', [
                ['Ideal gas equation & assumptions', ['Assumptions of kinetic theory', 'Ideal gas equation & gas laws', 'Degrees of freedom & equipartition']],
                ['Molecular speeds', ['RMS, mean & most probable speeds', 'Maxwell-Boltzmann distribution (Adv)', 'Effect of temperature on speeds']],
                ['Real gases', ['Van der Waals equation', 'Critical constants & liquefaction']]
            ]),
            ch('Oscillations & Waves', 5, 'high', [
                ['Simple harmonic motion', ['Equation of SHM & energy in SHM', 'Spring-mass & pendulum systems', 'Superposition of SHMs (Lissajous)']],
                ['Damped & forced oscillations', ['Damped harmonic motion', 'Resonance & sharpness of resonance']],
                ['Wave motion', ['Travelling waves & wave equation', 'Speed of sound in media', 'Superposition, beats & interference']],
                ['Standing waves & Doppler effect', ['Vibrating strings & organ pipes', 'Doppler effect (all cases)', 'Shock waves (Adv)']]
            ])
        ],
        // ==================== PHYSICS 12 ====================
        12: [
            ch('Electrostatics', 5, 'high', [
                ['Coulomb\'s law & electric field', ['Electric charge & Coulomb\'s law', 'Electric field & field lines', 'Electric dipole & its field']],
                ['Gauss\'s law & applications', ['Electric flux & Gauss\'s law', 'Field of shell, sphere & sheet', 'Conductors in electrostatic field']],
                ['Electric potential & potential energy', ['Potential due to point charge & dipole', 'Equipotential surfaces', 'Potential energy of a system of charges']],
                ['Capacitors & dielectrics', ['Parallel plate capacitor', 'Combination of capacitors', 'Dielectrics, polarisation & energy stored', 'RC charging basics']]
            ]),
            ch('Current Electricity', 5, 'high', [
                ['Current, drift & Ohm\'s law', ['Current density & drift velocity', 'Ohm\'s law & resistivity', 'Temperature dependence of resistance']],
                ['Kirchhoff\'s laws & circuits', ['KCL, KVL & loop analysis', 'Series-parallel networks', 'Wheatstone bridge & meter bridge']],
                ['RC circuits', ['Charging & discharging of a capacitor', 'Time constant & graphs']],
                ['Heating effect of current', ['Electric power & bulbs in series', 'Fuses & domestic circuits']]
            ]),
            ch('Magnetic Effects of Current & Magnetism', 5, 'high', [
                ['Biot-Savart & Ampere\'s laws', ['Field due to straight wire & loop', 'Field of solenoid & toroid', 'Ampere\'s circuital law']],
                ['Lorentz force & applications', ['Force on a moving charge in B', 'Cyclotron & velocity selector', 'Force on a current-carrying conductor']],
                ['Magnetic dipole', ['Torque on a current loop', 'Potential energy & galvanometer', 'Earth\'s magnetism & elements']],
                ['Magnetism & matter', ['Dia-, para- & ferro-magnetism', 'Hysteresis curve & susceptibility (Adv)']]
            ]),
            ch('Electromagnetic Induction & Alternating Current', 6, 'high', [
                ['Faraday\'s & Lenz\'s laws', ['Magnetic flux & induced EMF', 'Motional EMF', 'Self & mutual inductance']],
                ['Inductor circuits', ['Growth & decay in RL circuits', 'Energy stored in an inductor', 'LC oscillations']],
                ['AC circuits & phasors', ['Peak & RMS values, phasors', 'LCR series circuit', 'Resonance & power factor', 'Sharpness of resonance (Adv)']],
                ['Transformers & generators', ['AC generator principle', 'Transformer losses & efficiency']]
            ]),
            ch('Electromagnetic Waves', 2, 'low', [
                ['Displacement current & Maxwell\'s equations', ['Displacement current', 'Maxwell\'s equations (qualitative)']],
                ['EM spectrum & properties', ['EM spectrum & applications', 'Wave nature & speed in media']]
            ]),
            ch('Optics', 6, 'high', [
                ['Ray optics', ['Reflection & refraction (prism, dispersion)', 'Mirrors & lenses (thin lens formula)', 'Lens maker\'s formula & power', 'Optical instruments (microscope & telescope)']],
                ['Wave optics', ['Huygens\' principle & interference', 'Young\'s double slit experiment', 'Diffraction & polarisation', 'Resolving power (Adv)']],
                ['Defects of images & vision', ['Spherical & chromatic aberration', 'Defects of the human eye']]
            ]),
            ch('Dual Nature of Matter & Radiation', 3, 'med', [
                ['Photoelectric effect', ['Laws of photoelectric emission', 'Einstein\'s photoelectric equation', 'Graphs (Vs, Is-V) & work function']],
                ['Matter waves', ['de Broglie wavelength', 'Davisson-Germer experiment', 'Heisenberg uncertainty principle (Adv)']],
                ['X-rays', ['Production & Moseley\'s law', 'Characteristics & continuous spectra (Adv)']]
            ]),
            ch('Atoms & Nuclei', 4, 'med', [
                ['Bohr model & spectra', ['Bohr\'s postulates & hydrogen spectrum', 'Energy levels & excitation potential', 'De Broglie explanation of Bohr orbits']],
                ['Nuclear physics', ['Nuclear size, mass & binding energy', 'Mass-energy equivalence', 'Radioactivity & decay laws']],
                ['Nuclear reactions', ['Half-life & mean life', 'Fission & fusion reactors', 'Carbon dating & medical applications']]
            ]),
            ch('Electronic Devices', 4, 'med', [
                ['Energy bands & semiconductors', ['Conductors, insulators & semiconductors', 'Intrinsic & extrinsic semiconductors', 'p-n junction & depletion layer']],
                ['Diodes & their applications', ['Forward & reverse bias, V-I characteristics', 'Rectifiers (half & full wave)', 'Zener diode, LED, photodiode & solar cell']],
                ['Transistors & logic gates', ['CB, CE & CC configurations', 'Transistor as amplifier & switch', 'OR, AND, NOT, NAND, NOR gates']],
                ['Communication systems (basics)', ['Bandwidth & modulation (qualitative)', 'Propagation of EM waves']]
            ]),
            ch('Experimental Skills', 3, 'med', [
                ['Measuring instruments', ['Vernier calipers & zero error', 'Screw gauge & backlash error', 'Significant figures in measurements']],
                ['Electrical experiments', ['Ohm\'s law & resistivity', 'Meter bridge & potentiometer', 'Focal length & refractive index experiments']],
                ['Error analysis', ['Error in experiments & percentage error', 'Graphical analysis of experimental data']]
            ])
        ]
    },

    // ==================== CHEMISTRY 11 ====================
    chem: {
        11: [
            ch('Some Basic Concepts of Chemistry', 4, 'high', [
                ['Mole concept', ['Mole, molar mass & Avogadro number', 'Mole-mass-particle conversions', 'Mass-mass & mass-volume problems']],
                ['Stoichiometry', ['Balancing equations & limiting reagent', 'Percentage composition & empirical formula', 'Molecular formula from data']],
                ['Concentration terms', ['Molarity, molality & mole fraction', 'Normality & equivalents', 'Dilution & mixing of solutions', 'Parts per million (ppm)']]
            ]),
            ch('Structure of Atom', 4, 'high', [
                ['Atomic models', ['Thomson & Rutherford models', 'Bohr model & its limitations', 'Dual nature of matter']],
                ['Quantum mechanical model', ['Quantum numbers (n, l, m, s)', 'Orbitals & shapes (s, p, d)', 'Aufbau, Pauli & Hund rules']],
                ['Electronic configuration', ['Configuration of atoms & ions', 'Stability of half & fully filled orbitals', 'Periodicity in atomic properties']]
            ]),
            ch('Chemical Bonding & Molecular Structure', 6, 'high', [
                ['Ionic bonding', ['Formation & properties of ionic bonds', 'Lattice energy & Born-Haber cycle', 'Fajan\'s rules & polarisation']],
                ['Covalent bonding & VSEPR', ['Valence bond theory & hybridisation', 'VSEPR theory & molecular shapes', 'Polarity & dipole moment']],
                ['Molecular orbital theory', ['MOT of O2, N2 & CO', 'Bond order, stability & magnetism', 'Homo-nuclear diatomic molecules']],
                ['Intermolecular forces & H-bonding', ['Hydrogen bonding (intra & inter)', 'Van der Waals forces', 'VBT & percentage ionic character']]
            ]),
            ch('Chemical Thermodynamics', 5, 'high', [
                ['First law of thermodynamics', ['Internal energy & enthalpy', 'Heat capacity & specific heat', 'Hess\'s law of constant heat summation']],
                ['Second law & spontaneity', ['Entropy & its change', 'Gibbs free energy & spontaneity', 'Standard free energy change']],
                ['Thermochemistry', ['Heat of reaction, formation & combustion', 'Bond enthalpy & its applications', 'Resonance energy']]
            ]),
            ch('States of Matter: Gaseous & Liquid', 4, 'med', [
                ['Gaseous state', ['Gas laws & ideal gas equation', 'Dalton\'s law & Graham\'s law', 'Kinetic theory of gases & real gases']],
                ['Liquid state', ['Vapour pressure & surface tension', 'Viscosity & its measurement', 'Liquid crystals (intro)']]
            ]),
            ch('Equilibrium', 6, 'high', [
                ['Chemical equilibrium', ['Law of mass action & Kc, Kp', 'Reaction quotient & Le Chatelier\'s principle', 'Relation between Kp & Kc']],
                ['Ionic equilibrium', ['Acids, bases & pH scale', 'Buffer solutions & Henderson equation', 'Salt hydrolysis']],
                ['Solubility & dissociation', ['Solubility product (Ksp)', 'Common ion effect', 'Degree of dissociation & Ostwald dilution law', 'Acid-base titrations & indicators']]
            ]),
            ch('Redox Reactions', 3, 'med', [
                ['Oxidation number & concepts', ['Rules for oxidation number', 'Oxidising & reducing agents', 'Disproportionation reactions']],
                ['Balancing redox reactions', ['Ion-electron (half-reaction) method', 'Oxidation number method', 'Equivalent weight & normality in redox']]
            ]),
            ch('s-Block Elements', 2, 'med', [
                ['Alkali metals', ['Electronic configuration & general properties', 'Important compounds (NaOH, Na2CO3, NaCl)', 'Anomalous behaviour of lithium']],
                ['Alkaline earth metals', ['General properties & trends', 'Important compounds (CaO, CaCO3, plaster of Paris)', 'Diagonal relationship (Li-Mg, Be-Al)']]
            ]),
            ch('p-Block Elements (Group 13 & 14)', 4, 'high', [
                ['Boron family', ['General properties & trends', 'Borax, boric acid & diborane', 'Compounds of aluminium (AlCl3, alums)']],
                ['Carbon family', ['Allotropes of carbon (diamond, graphite, fullerene)', 'Oxides & oxyacids of carbon', 'Silicon, silicones & silicates']],
                ['Inert pair effect & anomalies', ['Oxidation state trends', 'Anomalous behaviour of the first element']]
            ]),
            ch('Organic Chemistry: Basic Principles & Techniques', 6, 'high', [
                ['IUPAC nomenclature', ['Naming of alkanes, alkenes, alkynes', 'Functional groups & priority order', 'Naming of poly-functional compounds']],
                ['Isomerism', ['Structural isomerism (chain, position, functional)', 'Stereoisomerism: geometrical & optical', 'Optical activity & chirality']],
                ['General organic chemistry (GOC)', ['Inductive, resonance & hyperconjugation', 'Electromeric & mesomeric effects', 'Acidity & basicity of organic compounds']],
                ['Reaction intermediates', ['Carbocations, carbanions & free radicals', 'Carbenes & nitrenes', 'Stability & rearrangements']],
                ['Purification & analysis', ['Distillation, crystallisation & chromatography', 'Qualitative analysis (Lassaigne\'s test)', 'Quantitative estimation of C, H, N, S, halogens']]
            ]),
            ch('Hydrocarbons', 5, 'high', [
                ['Alkanes', ['Preparation (Wurtz, decarboxylation)', 'Reactions: halogenation, combustion, cracking']],
                ['Alkenes & alkynes', ['Preparation & Saytzeff rule', 'Markovnikov & anti-Markovnikov addition', 'Ozonolysis & polymerisation']],
                ['Aromatic hydrocarbons', ['Huckel rule & aromaticity', 'Electrophilic substitution in benzene', 'Directive influence of substituents']],
                ['Stability & reactions of arenium ion', ['Nitration, sulphonation, halogenation', 'Friedel-Crafts reactions']]
            ])
        ],
        // ==================== CHEMISTRY 12 ====================
        12: [
            ch('Solid State', 3, 'med', [
                ['Crystal lattices & unit cells', ['Seven crystal systems & Bravais lattices', 'Packing in solids & voids', 'Density & number of atoms per unit cell']],
                ['Imperfections & defects', ['Point defects (Schottky, Frenkel)', 'Doping & non-stoichiometric defects', 'Electrical & magnetic properties of solids']]
            ]),
            ch('Solutions', 5, 'high', [
                ['Concentration & Raoult\'s law', ['Types of solutions & concentration terms', 'Raoult\'s law for ideal solutions', 'Ideal & non-ideal solutions']],
                ['Colligative properties', ['Relative lowering of vapour pressure', 'Elevation of boiling point & depression of freezing point', 'Osmotic pressure & reverse osmosis']],
                ['Abnormal molar masses', ['Van\'t Hoff factor', 'Degree of dissociation & association', 'Applications in molecular mass determination']]
            ]),
            ch('Electrochemistry', 4, 'high', [
                ['Conductance', ['Specific & molar conductance', 'Kohlrausch\'s law & applications', 'Conductometric titrations']],
                ['Electrochemical cells', ['Galvanic cells & cell notation', 'Nernst equation & EMF', 'Relation of EMF with Gibbs energy & equilibrium']],
                ['Batteries & corrosion', ['Primary & secondary batteries, fuel cells', 'Corrosion & its prevention']]
            ]),
            ch('Chemical Kinetics', 4, 'high', [
                ['Rate laws & order of reaction', ['Rate of reaction & rate law', 'Integrated rate equations (zero, first, second)', 'Half-life & pseudo-first order']],
                ['Arrhenius theory', ['Activation energy & Arrhenius equation', 'Effect of temperature & catalyst', 'Collision theory of reaction rates']],
                ['Advanced kinetics', ['Enzyme catalysis & Michaelis-Menten (Adv)', 'Parallel & consecutive reactions (Adv)', 'Fast reactions (Adv)']]
            ]),
            ch('Surface Chemistry', 2, 'med', [
                ['Adsorption', ['Adsorption vs absorption', 'Freundlich & Langmuir isotherms', 'Applications of adsorption']],
                ['Colloids & catalysis', ['Types of colloids & Tyndall effect', 'Electrophoresis & coagulation', 'Emulsions, micelles & catalysts']]
            ]),
            ch('p-Block Elements (Group 15–18)', 5, 'high', [
                ['Nitrogen family', ['Ammonia & nitric acid preparation', 'Oxides of nitrogen & their structures', 'Allotropes of phosphorus']],
                ['Oxygen family', ['Ozone & its reactions', 'Sulphuric acid (contact process)', 'Oxides & oxyacids of sulphur']],
                ['Halogens', ['Hydrochloric acid & its properties', 'Interhalogen compounds & oxides of halogens', 'Anomalous behaviour of fluorine']],
                ['Noble gases', ['Discovery & properties', 'Compounds of xenon (fluorides & oxides)']]
            ]),
            ch('d- & f-Block Elements', 3, 'med', [
                ['Transition metals', ['Electronic configuration & general properties', 'Oxidation states, colour & magnetic behaviour', 'KMnO4 & K2Cr2O7 reactions']],
                ['Inner transition elements', ['Lanthanoids: properties & lanthanoid contraction', 'Actinoids & their applications']],
                ['Compounds & uses', ['Interstitial compounds & alloys', 'Catalytic properties & uses']]
            ]),
            ch('Coordination Compounds', 5, 'high', [
                ['Werner\'s theory & nomenclature', ['Coordination entity, ligands & denticity', 'IUPAC naming of complexes', 'Oxidation number & EAN rule']],
                ['Isomerism in complexes', ['Structural, geometrical & optical isomerism', 'Coordination & ionisation isomerism']],
                ['Bonding in complexes', ['VBT & hybridisation', 'Crystal field theory (CFT)', 'Magnetic, colour & stability of complexes']],
                ['Organometallics (Adv)', ['Metal-carbon bonds & uses', 'Stability constants of complexes (Adv)']]
            ]),
            ch('Haloalkanes & Haloarenes', 4, 'high', [
                ['Preparation & properties', ['From alcohols, alkenes & alkanes', 'Physical & chemical properties', 'Polyhalogen compounds (DDT, freons)']],
                ['Nucleophilic substitution', ['SN1 & SN2 mechanisms', 'Stereochemistry of substitution', 'Effect of solvent & substrate structure']],
                ['Elimination reactions', ['E1 & E2 mechanisms', 'Saytzeff vs Hoffmann products']]
            ]),
            ch('Alcohols, Phenols & Ethers', 4, 'high', [
                ['Alcohols', ['Preparation (Grignard, hydration)', 'Reactions: oxidation, dehydration, esterification', 'Distinction tests (Lucas, Victor Meyer)']],
                ['Phenols', ['Acidity of phenols & its reasons', 'Electrophilic substitution reactions', 'Reimer-Tiemann & Kolbe reactions']],
                ['Ethers', ['Preparation (Williamson synthesis)', 'Cleavage by HI', 'Uses of ethers & epoxides']]
            ]),
            ch('Aldehydes, Ketones & Carboxylic Acids', 5, 'high', [
                ['Carbonyl compounds', ['Nucleophilic addition reactions', 'Aldol & crossed aldol condensation', 'Cannizzaro & Perkin reactions']],
                ['Reduction & oxidation', ['Clemmensen & Wolff-Kishner reduction', 'Tollen\'s, Fehling\'s & Schiff\'s tests', 'Baeyer-Villiger oxidation']],
                ['Carboxylic acids & derivatives', ['Acidity & substituent effects', 'Esterification & HVZ reaction', 'Amides, acid halides & anhydrides']]
            ]),
            ch('Amines', 4, 'high', [
                ['Preparation & properties', ['From nitro compounds, nitriles & amides', 'Basic strength order & reasons', 'Reactions of amines']],
                ['Diazonium salts', ['Preparation & stability', 'Synthetic applications (Sandmeyer, Gattermann)', 'Coupling reactions & azo dyes']],
                ['Distinguishing tests', ['Hinsberg test', 'Cyanides & isocyanides']]
            ]),
            ch('Biomolecules', 3, 'med', [
                ['Carbohydrates', ['Mono-, di- & polysaccharides', 'Glycosidic linkage & mutarotation', 'Glucose & fructose structures']],
                ['Proteins & amino acids', ['Peptide bond & classification of amino acids', 'Primary, secondary, tertiary & quaternary structure', 'Denaturation of proteins']],
                ['Nucleic acids, vitamins & enzymes', ['DNA & RNA structure', 'Vitamins: classification & deficiency', 'Enzymes & their action']]
            ]),
            ch('Polymers', 2, 'low', [
                ['Classification & polymerisation', ['Addition & condensation polymerisation', 'Copolymerisation & molecular mass']],
                ['Important polymers', ['PVC, Teflon, Nylon & polyester', 'Natural & synthetic rubber', 'Biodegradable & conducting polymers']]
            ]),
            ch('Chemistry in Everyday Life', 2, 'low', [
                ['Drugs & medicines', ['Classification & therapeutic action', 'Drug-target interaction basics']],
                ['Food & cleansing agents', ['Preservatives & artificial sweeteners', 'Soaps, detergents & cleansing action']]
            ])
        ]
    },

    // ==================== MATHEMATICS 11 ====================
    math: {
        11: [
            ch('Sets, Relations & Functions', 4, 'high', [
                ['Sets & operations', ['Types of sets & Venn diagrams', 'Laws of set operations', 'Power set & cartesian product']],
                ['Relations', ['Types of relations (reflexive, symmetric, transitive)', 'Equivalence relations', 'Number of relations on a set']],
                ['Functions', ['Domain, range & types of functions', 'Composition & inverse of functions', 'Graphs of standard functions']],
                ['Binary operations', ['Identity & inverse elements', 'Advanced problems (Adv)']]
            ]),
            ch('Trigonometry', 6, 'high', [
                ['Trigonometric identities', ['Compound & multiple angles', 'Submultiple angles & conditional identities', 'Trigonometric ratios of allied angles']],
                ['Trigonometric equations', ['General solutions of trig equations', 'Equations of the form a cos x + b sin x = c', 'Simultaneous & miscellaneous equations']],
                ['Properties of triangles', ['Sine & cosine rules', 'Napier\'s analogy & area of triangle', 'Circumcircle, incircle & escribed circles']],
                ['Heights & distances', ['Angle of elevation & depression', 'Two-point & river problems']]
            ]),
            ch('Complex Numbers & Quadratic Equations', 5, 'high', [
                ['Algebra of complex numbers', ['Modulus, argument & conjugate', 'Polar & exponential form', 'Triangle inequality']],
                ['De Moivre\'s theorem', ['Powers & roots of complex numbers', 'Roots of unity & their properties', 'Cube roots of unity applications']],
                ['Quadratic equations', ['Discriminant & nature of roots', 'Transformation of equations', 'Formation of equations from roots', 'Location of roots (Adv)']],
                ['Argand plane & loci', ['Geometric representation of complex numbers', 'Loci problems (Adv)']]
            ]),
            ch('Linear Inequalities', 2, 'low', [
                ['Linear inequalities in one variable', ['Solution of linear inequalities', 'Modulus & quadratic inequalities']],
                ['Linear inequalities in two variables', ['Graphical solution of inequalities', 'System of linear inequalities']]
            ]),
            ch('Permutations & Combinations', 4, 'high', [
                ['Fundamental principle of counting', ['Multiplication & addition principles', 'Arrangements in a row']],
                ['Permutations', ['Permutations with/without repetition', 'Circular permutations', 'Restricted arrangements']],
                ['Combinations', ['Selection & distribution problems', 'Geometrical applications', 'Derangements & miscellaneous (Adv)']]
            ]),
            ch('Binomial Theorem', 3, 'high', [
                ['Binomial theorem (positive index)', ['General & middle terms', 'Term independent of x', 'Greatest term']],
                ['Binomial coefficients & identities', ['Sum of coefficients & combinatorial identities', 'Multinomial theorem (Adv)', 'Binomial for negative/fractional index (Adv)']]
            ]),
            ch('Sequences & Series', 5, 'high', [
                ['Progressions', ['Arithmetic, geometric & harmonic progressions', 'Arithmetic & geometric means', 'Arithmetico-geometric progression']],
                ['Sum of series', ['Sigma notation & standard sums', 'Method of differences', 'Special series (n, n², n³)']],
                ['Inequalities (Adv)', ['AM-GM-HM & Cauchy-Schwarz', 'Miscellaneous series (Adv)']]
            ]),
            ch('Straight Lines', 4, 'high', [
                ['Forms of a line', ['Slope, intercept & normal forms', 'Point-slope & two-point forms', 'Angle between lines']],
                ['Distance & concurrency', ['Perpendicular distance from a point', 'Concurrency & family of lines', 'Bisectors of angles between lines']],
                ['Locus & pair of lines (Adv)', ['Equation of locus', 'Combined equation of pair of lines']]
            ]),
            ch('Conic Sections', 6, 'high', [
                ['Circle', ['Standard & general equation of circle', 'Tangents, normals & chords', 'Family of circles & orthogonal circles']],
                ['Parabola', ['Standard forms & parametric coordinates', 'Tangents & normals', 'Chords & focal properties']],
                ['Ellipse', ['Standard equation & eccentricity', 'Tangents & normals', 'Auxiliary circle & director circle']],
                ['Hyperbola', ['Standard equation & asymptotes', 'Tangents & normals', 'Rectangular hyperbola', 'Reflective properties of conics (Adv)']]
            ]),
            ch('Introduction to Three Dimensional Geometry', 3, 'high', [
                ['Coordinate system in 3D', ['Axes, planes & octants', 'Distance & section formula']],
                ['Direction ratios & cosines', ['Direction cosines & ratios', 'Angle between two lines']]
            ]),
            ch('Limits & Derivatives', 4, 'high', [
                ['Limits', ['Algebra of limits', 'Standard limits & expansions', 'L\'Hôpital\'s rule (Adv)', 'Limits of trigonometric & exponential functions']],
                ['Differentiation from first principles', ['Derivative definition', 'Rules: product, quotient & chain', 'Derivatives of trig, exponential & log functions']],
                ['Advanced differentiation (Adv)', ['Implicit & parametric functions', 'Derivatives of inverse trigonometric functions', 'Higher order derivatives']]
            ]),
            ch('Mathematical Reasoning', 2, 'low', [
                ['Statements & logic', ['Statements, negation & quantifiers', 'Compound statements: AND, OR, NOT', 'Converse, contrapositive & inverse']],
                ['Validity of statements', ['Tautology, contradiction & contingency', 'Truth tables']]
            ]),
            ch('Statistics', 4, 'med', [
                ['Measures of central tendency', ['Mean, median & mode', 'Combined mean & partition values']],
                ['Measures of dispersion', ['Range & quartile deviation', 'Mean deviation & standard deviation', 'Variance & coefficient of variation']],
                ['Frequency distributions', ['Grouped data analysis', 'Comparison of distributions']]
            ]),
            ch('Probability', 4, 'high', [
                ['Classical probability', ['Sample space & events', 'Axioms of probability', 'Addition & multiplication theorems']],
                ['Conditional probability', ['Independent & mutually exclusive events', 'Total probability theorem', 'Bayes\' theorem']]
            ])
        ],
        // ==================== MATHEMATICS 12 ====================
        12: [
            ch('Relations & Functions (incl. Inverse Trigonometry)', 4, 'high', [
                ['Relations & functions', ['Types of relations & functions', 'One-one, onto & bijective functions', 'Composition & inverse of functions']],
                ['Inverse trigonometric functions', ['Domain & range of inverse trig functions', 'Graphs of inverse trig functions', 'Identities & properties']],
                ['Binary operations & real functions', ['Graphs of standard functions', 'Transformations of graphs']]
            ]),
            ch('Matrices', 4, 'high', [
                ['Types & operations', ['Types of matrices & operations', 'Transpose, symmetric & skew-symmetric', 'Equality & multiplication of matrices']],
                ['Elementary transformations', ['Row & column operations', 'Inverse by elementary transformations', 'Orthogonal matrices (Adv)']],
                ['Matrix equations', ['Solving matrix equations', 'Rank & consistency basics (Adv)']]
            ]),
            ch('Determinants', 4, 'high', [
                ['Properties of determinants', ['Minors, cofactors & expansion', 'Properties & applications', 'Product of determinants']],
                ['Adjoint & inverse', ['Adjoint of a matrix', 'Inverse & its properties', 'Determinant of adjoint (Adv)']],
                ['Linear equations', ['Cramer\'s rule', 'Consistency of linear equations', 'System of homogeneous equations']]
            ]),
            ch('Continuity & Differentiability', 5, 'high', [
                ['Continuity', ['Continuity at a point & in an interval', 'Types of discontinuities', 'Continuity of composite & standard functions']],
                ['Differentiability', ['Differentiability & its geometrical meaning', 'Chain rule, implicit & inverse functions', 'Exponential, logarithmic & parametric differentiation']],
                ['Mean value theorems (Adv)', ['Rolle\'s theorem', 'Lagrange\'s mean value theorem', 'Applications']]
            ]),
            ch('Application of Derivatives', 6, 'high', [
                ['Tangents & normals', ['Equation of tangent & normal', 'Angle of intersection of curves', 'Lengths of tangent, normal, subtangent, subnormal']],
                ['Increasing & decreasing functions', ['Monotonicity from first derivative', 'Maxima & minima (first & second derivative tests)', 'Points of inflection (Adv)']],
                ['Word problems', ['Maximisation & minimisation problems', 'Applied optimization']]
            ]),
            ch('Integrals', 7, 'high', [
                ['Indefinite integrals', ['Substitution & standard forms', 'Integration by parts', 'Partial fractions']],
                ['Trigonometric integrals', ['Integrals of trigonometric functions', 'Special forms & reduction formulae', 'Integration of rational & irrational functions']],
                ['Definite integrals', ['Properties of definite integrals', 'Leibniz rule & advanced properties (Adv)', 'Limit of sums (Adv)']]
            ]),
            ch('Application of Integrals', 4, 'high', [
                ['Area under curves', ['Area bounded by a curve & axis', 'Area between two curves', 'Area of parabola, ellipse & circle']],
                ['Advanced area problems', ['Area with parametric curves (Adv)', 'Miscellaneous area problems']]
            ]),
            ch('Differential Equations', 4, 'high', [
                ['Basics & formation', ['Order & degree of differential equations', 'Formation of differential equations']],
                ['Solution methods', ['Variable separable equations', 'Homogeneous differential equations', 'Linear differential equations & integrating factor']],
                ['Advanced equations (Adv)', ['Bernoulli & exact equations', 'Applications (growth, decay, motion)']]
            ]),
            ch('Vector Algebra', 5, 'high', [
                ['Vectors & operations', ['Types of vectors & operations', 'Scalar (dot) product & its properties', 'Vector (cross) product & its properties']],
                ['Triple products', ['Scalar triple product & volume', 'Vector triple product (Adv)', 'Applications to geometry (Adv)']]
            ]),
            ch('Three Dimensional Geometry', 6, 'high', [
                ['Line in 3D', ['Direction cosines & ratios', 'Equation of a line (various forms)', 'Angle between lines & shortest distance', 'Coplanar & skew lines']],
                ['Plane in 3D', ['Equation of a plane (various forms)', 'Angle between planes', 'Distance of a point from a plane', 'Line-plane problems']],
                ['Advanced 3D problems', ['Intersection of line & plane', 'Sphere & its equations (Adv)', 'Image & foot of perpendicular (Adv)']]
            ]),
            ch('Linear Programming', 3, 'med', [
                ['Formulation of LPP', ['Linear inequalities & constraints', 'Objective function & optimisation']],
                ['Graphical solution', ['Feasible region & corner points', 'Diet & transportation problems']]
            ]),
            ch('Probability (Advanced)', 5, 'high', [
                ['Conditional probability', ['Conditional probability & independence', 'Bayes\' theorem & applications', 'Total probability']],
                ['Random variables', ['Random variable & its distribution', 'Mean & variance of a random variable', 'Binomial distribution']],
                ['Advanced probability (Adv)', ['Probability distributions & expectations', 'Miscellaneous advanced problems']]
            ])
        ]
    }
};

// ==================== NORMALISATION ====================

function pad(n) { return String(n).padStart(2, '0'); }

// Build indexed structure with stable ids:
// chapter: <subj>-<class>-<nn>   topic: ...-t<n>   subtopic: ...-s<n>
export const SYLLABUS = {};
export const CHAPTERS = [];      // flat list of all chapters
export const SUBTOPICS = [];     // flat list of all subtopics (leaf level)

for (const subject of SUBJECTS) {
    SYLLABUS[subject.id] = {};
    for (const cls of [11, 12]) {
        const list = (RAW[subject.id] && RAW[subject.id][cls]) || [];
        SYLLABUS[subject.id][cls] = list.map((c, i) => {
            const chapter = {
                id: `${subject.id}-${cls}-${pad(i + 1)}`,
                subjectId: subject.id,
                subject: subject.name,
                class: cls,
                name: c.name,
                weight: c.weight,
                adv: c.adv,
                index: i + 1,
                topics: c.topics.map((t, j) => ({
                    id: `${subject.id}-${cls}-${pad(i + 1)}-t${j + 1}`,
                    chapterId: `${subject.id}-${cls}-${pad(i + 1)}`,
                    subjectId: subject.id,
                    class: cls,
                    name: t.name,
                    subs: t.subs.map((s, k) => ({
                        id: `${subject.id}-${cls}-${pad(i + 1)}-t${j + 1}-s${k + 1}`,
                        topicId: `${subject.id}-${cls}-${pad(i + 1)}-t${j + 1}`,
                        chapterId: `${subject.id}-${cls}-${pad(i + 1)}`,
                        subjectId: subject.id,
                        subject: subject.name,
                        class: cls,
                        chapterName: c.name,
                        topicName: t.name,
                        name: s
                    }))
                }))
            };
            chapter.subtopicCount = chapter.topics.reduce((n, t) => n + t.subs.length, 0);
            CHAPTERS.push(chapter);
            chapter.topics.forEach(t => SUBTOPICS.push(...t.subs));
            return chapter;
        });
    }
}

export const TOTAL_SUBTOPICS = SUBTOPICS.length;

// ==================== LOOKUP HELPERS ====================

export function getSubject(subjectId) {
    return SUBJECTS.find(s => s.id === subjectId);
}

export function getChapter(chapterId) {
    return CHAPTERS.find(c => c.id === chapterId);
}

export function getSubtopic(subtopicId) {
    return SUBTOPICS.find(s => s.id === subtopicId);
}

export function getTopic(topicId) {
    for (const c of CHAPTERS) {
        const t = c.topics.find(t => t.id === topicId);
        if (t) return t;
    }
    return null;
}

// All chapters of a subject/class
export function getChapters(subjectId, cls) {
    return SYLLABUS[subjectId] ? (SYLLABUS[subjectId][cls] || []) : [];
}

// Weight of a chapter, used for weighted coverage
export function chapterWeight(chapterId) {
    const c = getChapter(chapterId);
    return c ? c.weight : 0;
}

// Search chapters/topics/subtopics by text
export function searchSyllabus(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    for (const c of CHAPTERS) {
        const chapterHit = c.name.toLowerCase().includes(q);
        for (const t of c.topics) {
            const topicHit = t.name.toLowerCase().includes(q);
            for (const s of t.subs) {
                if (chapterHit || topicHit || s.name.toLowerCase().includes(q)) {
                    results.push({ chapter: c, topic: t, sub: s });
                }
            }
        }
    }
    return results;
}

// Group search results by chapter
export function groupByChapter(results) {
    const map = new Map();
    results.forEach(r => {
        if (!map.has(r.chapter.id)) map.set(r.chapter.id, { chapter: r.chapter, hits: [] });
        map.get(r.chapter.id).hits.push(r);
    });
    return Array.from(map.values());
}

export const ADV_PRIORITY = { high: '🔥 High', med: '📘 Medium', low: '📗 Low' };
