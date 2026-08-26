import 'dotenv/config';

export const config = {
  port:            process.env.PORT || 3008,
  nodeEnv:         process.env.NODE_ENV || 'development',
  databaseUrl:     process.env.DATABASE_URL,
  jwtSecret:       process.env.JWT_SECRET,
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  voyageApiKey:    process.env.VOYAGE_API_KEY,
};
