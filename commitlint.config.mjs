export default {
  extends: ['@commitlint/config-conventional'],
  parserPreset: {
    parserOpts: {
      // Permite extraer el ticket de Jira si va entre corchetes
      issuePrefixes: ['FUNMERANI-'], // <-- Cambia PROJ por la clave de tu proyecto en Jira
    },
  },
  rules: {
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert'],
    ],
    // Exige que el mensaje mencione el ticket de Jira (ej. PROJ-123)
    'references-empty': [2, 'never'],
    'subject-case': [0], // Evita errores si el ticket de Jira está en MAYÚSCULAS
  },
};
    