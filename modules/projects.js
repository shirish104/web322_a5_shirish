require('dotenv').config();
require('pg'); // ensure pg is bundled for vercel
const { Sequelize, DataTypes, Op } = require('sequelize');

const sequelize = new Sequelize(process.env.PGDATABASE, process.env.PGUSER, process.env.PGPASSWORD, {
  host: process.env.PGHOST,
  dialect: 'postgres',
  dialectOptions: {
    ssl: process.env.NODE_ENV === 'production' ? { require: true, rejectUnauthorized: false } : false
  },
  logging: false
});

// Models (timestamps disabled)
const SectorModel = sequelize.define('Sector', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sector_name: { type: DataTypes.STRING, allowNull: false }
}, { timestamps: false });

const ProjectModel = sequelize.define('Project', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  feature_img_url: { type: DataTypes.STRING, allowNull: false },
  summary_short: { type: DataTypes.TEXT, allowNull: false },
  intro_short: { type: DataTypes.TEXT, allowNull: false },
  impact: { type: DataTypes.TEXT, allowNull: false },
  original_source_url: { type: DataTypes.STRING, allowNull: false },
  sector_id: { type: DataTypes.INTEGER, allowNull: false }
}, { timestamps: false });

ProjectModel.belongsTo(SectorModel, { foreignKey: 'sector_id' });

module.exports.initialize = () => {
  return sequelize.sync();
};

module.exports.getAllProjects = () => {
  return ProjectModel.findAll({ include: [SectorModel], order: [['id', 'ASC']] });
};

module.exports.getProjectById = (projectId) => {
  return ProjectModel.findAll({
    include: [SectorModel],
    where: { id: projectId }
  }).then(rows => {
    if (!rows || rows.length === 0) throw "Unable to find requested project";
    return rows[0];
  });
};

module.exports.getProjectsBySector = (sector) => {
  return ProjectModel.findAll({
    include: [SectorModel],
    where: { '$Sector.sector_name$': { [Op.iLike]: `%${sector}%` } }
  }).then(rows => {
    if (!rows || rows.length === 0) throw "Unable to find requested projects";
    return rows;
  });
};

module.exports.getAllSectors = () => {
  return SectorModel.findAll({ order: [['sector_name', 'ASC']] });
};

module.exports.addProject = (projectData) => {
  return ProjectModel.create(projectData).then(() => {})
    .catch(err => { throw (err?.errors?.[0]?.message || 'Failed to add project'); });
};

module.exports.editProject = (id, projectData) => {
  return ProjectModel.update(projectData, { where: { id } }).then(() => {})
    .catch(err => { throw (err?.errors?.[0]?.message || 'Failed to edit project'); });
};

module.exports.deleteProject = (id) => {
  return ProjectModel.destroy({ where: { id } }).then(() => {})
    .catch(err => { throw (err?.errors?.[0]?.message || 'Failed to delete project'); });
};
