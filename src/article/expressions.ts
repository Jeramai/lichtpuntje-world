import type { TargetLanguage } from "../../shared/languages";
import type { CardWord } from "../practice/cards";

const inLanguage =
  (target: TargetLanguage) =>
  (lemma: string, translation: string, meaning: string): CardWord => ({
    target,
    lemma,
    translation,
    meaning,
    sentence: "",
  });
const expression = inLanguage("nl");
const expresion = inLanguage("es");

const DUTCH: CardWord[] = [
  expression("Het regent pijpenstelen", "It's raining cats and dogs", "Het regent heel hard."),
  expression("Met de deur in huis vallen", "To get straight to the point", "Meteen zeggen waar het om gaat."),
  expression("De kat uit de boom kijken", "To wait and see", "Eerst afwachten voordat je iets doet."),
  expression("Iemand een hart onder de riem steken", "To cheer someone up", "Iemand moed geven."),
  expression("Op rolletjes lopen", "To go like clockwork", "Zonder problemen verlopen."),
  expression("Ergens geen kaas van gegeten hebben", "To know nothing about something", "Ergens helemaal niets van weten."),
  expression("Een gat in de lucht springen", "To jump for joy", "Heel blij zijn."),
  expression("In de wolken zijn", "To be on cloud nine", "Heel gelukkig zijn."),
  expression("Van een mug een olifant maken", "To make a mountain out of a molehill", "Iets kleins groter maken dan het is."),
  expression("Twee vliegen in één klap slaan", "To kill two birds with one stone", "Twee dingen tegelijk bereiken."),
  expression("De spijker op zijn kop slaan", "To hit the nail on the head", "Precies het goede zeggen."),
  expression("Met je neus in de boter vallen", "To strike lucky", "Precies op het goede moment ergens zijn."),
  expression("Het neusje van de zalm", "The cream of the crop", "Het allerbeste."),
  expression("Over koetjes en kalfjes praten", "To make small talk", "Over gewone, kleine dingen praten."),
  expression("Oefening baart kunst", "Practice makes perfect", "Door veel te oefenen word je goed."),
  expression("Oost west, thuis best", "There's no place like home", "Thuis is het altijd het fijnst."),
  expression("Je ei kwijt kunnen", "To get something off your chest", "Kunnen zeggen wat je denkt of voelt."),
  expression("Iets uit je duim zuigen", "To make something up", "Iets verzinnen."),
  expression("Iemand in de maling nemen", "To pull someone's leg", "Iemand voor de gek houden."),
  expression("Zijn beste beentje voorzetten", "To put your best foot forward", "Zo goed mogelijk je best doen."),
  expression("Water bij de wijn doen", "To meet someone halfway", "Minder vragen dan je wilde, zodat je het eens wordt."),
  expression("Het ijzer smeden als het heet is", "To strike while the iron is hot", "Een kans meteen grijpen."),
  expression("Ergens een nachtje over slapen", "To sleep on it", "Pas de volgende dag beslissen."),
  expression("Een frisse neus halen", "To get some fresh air", "Even naar buiten gaan."),
  expression("Zo gezond als een vis", "As fit as a fiddle", "Heel gezond."),
  expression("Het hoofd koel houden", "To keep a cool head", "Rustig blijven als het spannend wordt."),
  expression("Aan de bel trekken", "To raise the alarm", "Laten weten dat er een probleem is."),
  expression("De draad weer oppakken", "To pick up where you left off", "Weer verdergaan waar je was gebleven."),
  expression("Iets door de vingers zien", "To turn a blind eye", "Iets toestaan wat eigenlijk niet mag."),
  expression("Op je tenen lopen", "To push yourself too hard", "Meer doen dan je eigenlijk aankunt."),
  expression("Nu komt de aap uit de mouw", "Now the truth comes out", "Nu blijkt wat de echte bedoeling is."),
  expression("Een appeltje met iemand te schillen hebben", "To have a bone to pick with someone", "Nog iets moeten uitpraten met iemand."),
  expression("Tussen de soep en de aardappels", "In between other things", "Snel, tussen andere dingen door."),
  expression("Voor spek en bonen meedoen", "To make up the numbers", "Meedoen zonder echt mee te tellen."),
  expression("Hoge bomen vangen veel wind", "Tall poppies get cut down", "Wie opvalt, krijgt veel kritiek."),
  expression("Wie het laatst lacht, lacht het best", "He who laughs last laughs best", "Wie aan het eind wint, heeft echt gewonnen."),
  expression("Alle hens aan dek", "All hands on deck", "Iedereen moet nu meehelpen."),
  expression("Daar is geen speld tussen te krijgen", "You can't fault it", "Het klopt helemaal."),
  expression("Iemand de hand boven het hoofd houden", "To protect someone", "Iemand beschermen, ook als die iets fout doet."),
  expression("Een kat in de zak kopen", "To buy a pig in a poke", "Iets kopen dat achteraf tegenvalt."),
];

const SPANISH: CardWord[] = [
  expresion("Estar en las nubes", "To have your head in the clouds", "Pensar en otras cosas y no prestar atención."),
  expresion("Costar un ojo de la cara", "To cost an arm and a leg", "Ser muy caro."),
  expresion("Ser pan comido", "To be a piece of cake", "Ser muy fácil."),
  expresion("Tomar el pelo", "To pull someone's leg", "Decir algo falso a alguien en broma."),
  expresion("Echar una mano", "To lend a hand", "Ayudar a alguien."),
  expresion("Estar como pez en el agua", "To be in your element", "Sentirse muy cómodo en un lugar."),
  expresion("Matar dos pájaros de un tiro", "To kill two birds with one stone", "Hacer dos cosas a la vez."),
  expresion("Más vale tarde que nunca", "Better late than never", "Es mejor hacer algo tarde que no hacerlo."),
  expresion("No tener pelos en la lengua", "To speak your mind", "Decir lo que piensas sin miedo."),
  expresion("Dar en el clavo", "To hit the nail on the head", "Decir o hacer exactamente lo correcto."),
  expresion("Estar de buen humor", "To be in a good mood", "Sentirse alegre."),
  expresion("Ponerse las pilas", "To get your act together", "Empezar a trabajar con más energía."),
  expresion("A mal tiempo, buena cara", "To keep your chin up", "Estar alegre aunque las cosas vayan mal."),
  expresion("Poco a poco se va lejos", "Slow and steady wins the race", "Con pasos pequeños llegas lejos."),
  expresion("La práctica hace al maestro", "Practice makes perfect", "Si practicas mucho, aprendes bien."),
  expresion("Hablar por los codos", "To talk a mile a minute", "Hablar mucho."),
  expresion("Estar hecho polvo", "To be worn out", "Estar muy cansado."),
  expresion("Tirar la toalla", "To throw in the towel", "Dejar de intentar algo."),
  expresion("Ir al grano", "To get to the point", "Decir enseguida lo importante."),
  expresion("Empezar con buen pie", "To get off on the right foot", "Empezar algo bien."),
];

export const EXPRESSIONS: Record<TargetLanguage, CardWord[]> = { nl: DUTCH, es: SPANISH };
