require('dotenv').config();
require('pg');
const fs = require('fs');
const path = require('path');
const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize(process.env.PGDATABASE, process.env.PGUSER, process.env.PGPASSWORD, {
  host: process.env.PGHOST,
  dialect: 'postgres',
  dialectOptions: {
    ssl: process.env.NODE_ENV === 'production' ? { require: true, rejectUnauthorized: false } : false
  },
  logging: false
});

const Sector = sequelize.define('Sector', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sector_name: { type: DataTypes.STRING, allowNull: false }
}, { timestamps: false });

const Project = sequelize.define('Project', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  feature_img_url: { type: DataTypes.STRING, allowNull: false },
  summary_short: { type: DataTypes.TEXT, allowNull: false },
  intro_short: { type: DataTypes.TEXT, allowNull: false },
  impact: { type: DataTypes.TEXT, allowNull: false },
  original_source_url: { type: DataTypes.STRING, allowNull: false },
  sector_id: { type: DataTypes.INTEGER, allowNull: false }
}, { timestamps: false });

Project.belongsTo(Sector, { foreignKey: 'sector_id' });

(async () => {
  try {
    await sequelize.sync();

    // Load JSON
    const sectorsPath = path.join(__dirname, 'data', 'sectorData.json');
    const projectsPath = path.join(__dirname, 'data', 'projectData.json');
    const sectors = JSON.parse(fs.readFileSync(sectorsPath, 'utf8'));
    const projects = JSON.parse(fs.readFileSync(projectsPath, 'utf8'));

    // Reset tables to keep IDs matching JSON
    await Project.destroy({ where: {}, truncate: true, cascade: true });
    await Sector.destroy({ where: {}, truncate: true, cascade: true });

    // Insert sectors then projects (IDs preserved by Sequelize bulkCreate if provided)
    await Sector.bulkCreate(sectors);
    await Project.bulkCreate(projects);

    console.log(`✅ Seed complete: inserted ${sectors.length} sectors and ${projects.length} projects.`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
})();
