const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');

const quizQuestions = [
  { question: 'Waa imisa caasimada Soomaaliya?', answers: ['Mogadishu', 'Hargeisa', 'Kismayo', 'Baidoa'], correct: 0 },
  { question: 'Diinta ugu badan Soomaaliya waa?', answers: ['Islam', 'Christianity', 'Judaism', 'Hinduism'], correct: 0 },
  { question: 'Waa maxay magaca webiga ugu dheer aduunka?', answers: ['Nile', 'Amazon', 'Yangtze', 'Mississippi'], correct: 0 },
  { question: 'Ciyaarta kubadda cagta ee kooxuhu inta badan ku ciyaaraan waa?', answers: ['Football', 'Cricket', 'Basketball', 'Tennis'], correct: 0 }
];
const userScores = new Map();

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

const getLeaderboard = () => {
  const entries = Array.from(userScores.entries());
  entries.sort((a, b) => b[1].xp - a[1].xp);
  return entries.slice(0, 5).map(([id, data], index) => `${index + 1}. <@${id}> - ${data.xp} XP`).join('\n') || 'Wali qoraal ma jiro.';
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('quiz')
    .setDescription('Ciyaar su’aalo Soomaali, Diin, Juqraafi, Football')
    .addStringOption(option => option.setName('category').setDescription('Xulo qayb').setRequired(false)
      .addChoices(
        { name: 'Soomaali', value: 'somaali' },
        { name: 'Diin', value: 'diin' },
        { name: 'Juqraafi', value: 'juqraafi' },
        { name: 'Football', value: 'football' }
      )),
  async execute(interaction) {
    const question = shuffle([...quizQuestions])[0];
    const shuffledAnswers = shuffle([...question.answers]);
    const correctIndex = shuffledAnswers.indexOf(question.answers[question.correct]);

    const row = new ActionRowBuilder().addComponents(
      shuffledAnswers.map((answer, index) => new ButtonBuilder()
        .setCustomId(`quiz_${index}`)
        .setLabel(answer)
        .setStyle(ButtonStyle.Primary))
    );

    const embed = new EmbedBuilder()
      .setTitle('Somali Quiz')
      .setDescription(question.question)
      .setColor(0x00AE86)
      .setFooter({ text: 'Riix jawaabta saxda ah si aad XP u hesho' });

    await interaction.reply({ embeds: [embed], components: [row], ephemeral: false });
    interaction.client.quizState = interaction.client.quizState || new Map();
    interaction.client.quizState.set(interaction.user.id, { correctIndex, xp: 20 });
  },
  async handleButton(interaction) {
    if (!interaction.customId.startsWith('quiz_')) return false;

    const state = interaction.client.quizState?.get(interaction.user.id);
    if (!state) {
      await interaction.reply({ content: 'Fadlan marka hore /quiz isticmaal.', ephemeral: true });
      return true;
    }

    const selected = parseInt(interaction.customId.split('_')[1], 10);
    const isCorrect = selected === state.correctIndex;
    const user = userScores.get(interaction.user.id) || { xp: 0, correct: 0 };

    if (isCorrect) {
      user.xp += state.xp;
      user.correct += 1;
    }
    userScores.set(interaction.user.id, user);
    interaction.client.quizState.delete(interaction.user.id);

    const result = isCorrect ? 'Sax!' : 'Khalad.';
    const reply = `${result} Waxaad heshay ${isCorrect ? state.xp : 0} XP.\nLeaderboard:\n${getLeaderboard()}`;

    await interaction.update({ content: reply, embeds: [], components: [] });
    return true;
  }
};
