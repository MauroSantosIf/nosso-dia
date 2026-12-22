/* Retratos e lembranças: as fotos não documentam necessariamente a ocasião narrada. */
const ninaPhotos = [
  ["nina-01.jpeg", "Viviane abraça Nina no sofá."],
  ["nina-02.jpeg", "Viviane deitada ao lado da Nina."],
  ["nina-03.jpeg", "Viviane posa com Nina sentada ao seu lado."],
  ["nina-04.jpeg", "Viviane e Nina aparecem bem juntinhas."],
  ["nina-05.jpeg", "Viviane descansa junto de Nina."],
  ["nina-06.jpeg", "Viviane faz carinho em Nina."],
  ["nina-07.jpeg", "Nina está no colo de Viviane."],
  ["nina-08.jpeg", "Viviane e Nina ficam abraçadas."],
  ["nina-09.jpeg", "Nina dá um beijo em Viviane."]
].map(([file, alt], index) => ({
  src: `assets/nina/${file}`,
  alt,
  position: "50% 50%",
  width: [1200, 900, 1200, 900, 900, 900, 900, 900, 900][index],
  height: 1600
}));

const couplePhotoDimensions = {
  "02": [1200, 1600],
  "05": [908, 1600],
  "07": [1200, 1600],
  "09": [1200, 1600],
  "10": [1170, 1551],
  "16": [1600, 1200],
  "18": [1200, 1600],
  "22": [1200, 1600],
  "24": [1200, 1600],
  "25": [1200, 1600],
  "31": [1200, 1600],
  "34": [900, 1600],
  "36": [900, 1600],
  "40": [900, 1600]
};

window.StoryMedia = {
  ninaEnabled: true,
  photo(number, position = "50% 50%") {
    const [width, height] = couplePhotoDimensions[number];
    return { src: `assets/fotos/foto-${number}.webp`, alt: "Uma lembrança de Mauro e Viviane", position, width, height };
  },
  get opening() { return this.photo("34"); },
  get declaration() { return this.photo("09"); },
  get heart() { return ["16", "10", "05", "07", "36", "22", "02", "09", "34", "18", "24", "31", "25", "40"].map(n => this.photo(n)); },
  get chapters() {
    return {
      "01": { photos: [this.photo("34")], effect: "opening" },
      "02": { photos: [this.photo("07")], effect: "album" },
      "03": { photos: [], effect: "cupcake" },
      "04": { photos: [this.photo("22")], effect: "kiss" },
      "05": { photos: [this.photo("31")], effect: "night" },
      "06": { photos: [this.photo("05")], effect: "memories", video: null },
      "07": { photos: [this.photo("18")], effect: "domino" },
      "08": {
        photos: [this.photo("16"), this.photo("36"), this.photo("40")],
        effect: "polaroids",
        captions: ["Viviane Farias!", "Essa sua dancinha, Bem…", "Nossas brincadeiras, nossas lembranças."],
        galleryLabel: "Fotos e vídeo das brincadeiras de Mauro e Viviane",
        video: "assets/videos/brincadeiras-casal.mp4",
        videoLabel: "Mauro e Viviane brincando de lutinha",
        videoCaption: "Uma das nossas brincadeiras de lutinha.",
        poster: "assets/videos/brincadeiras-casal-poster.jpg"
      },
      "09": { photos: [this.photo("25")], effect: "quiet", quote: "Você virou minha melhor amiga também." },
      "10": { photos: [this.photo("24")], effect: "sunflowers" },
      "11": {
        photos: ninaPhotos,
        effect: "memorial",
        galleryLabel: "Nove fotografias de Viviane com Nina"
      },
      "12": { photos: [this.photo("02"), this.photo("10")], effect: "dreams" }
    };
  }
};
