require('ts-node').register({
    compilerOptions: {
        module: 'commonjs',
    },
});

module.exports = require('./tailwind.config.ts').default;