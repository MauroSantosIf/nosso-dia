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
].map(([file, alt]) => ({ src: `assets/nina/${file}`, alt, position: "50% 50%" }));

window.StoryMedia = {
  ninaEnabled: true,
  photo(number, position = "50% 50%") {
    return { src: `assets/fotos/foto-${number}.webp`, alt: "Uma lembrança de Mauro e Viviane", position };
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
      "07": { photos: [], effect: "domino" },
      "08": { photos: [this.photo("16"), this.photo("18"), this.photo("36"), this.photo("40")], effect: "polaroids",
        captions: ["Viviane Farias!", "Olha o que aprendi enquanto estava dormindo.", "Essa sua dancinha, Bem…", "Nossas brincadeiras, nossas lembranças."] },
      "09": { photos: [this.photo("25")], effect: "quiet", quote: "Você virou minha melhor amiga também." },
      "10": { photos: [this.photo("24")], effect: "sunflowers" },
      "11": {
        photos: ninaPhotos,
        effect: "memorial",
        video: "assets/nina/nina-momento.mp4",
        videoCaption: "Um pedacinho de vocês juntas.",
        poster: "assets/nina/nina-03.jpeg"
      },
      "12": { photos: [this.photo("02"), this.photo("10")], effect: "dreams" }
    };
  }
};
