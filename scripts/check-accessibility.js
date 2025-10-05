/**
 * Script pour vérifier l'accessibilité de l'application
 * Utilise axe-core pour analyser les problèmes d'accessibilité
 */

const puppeteer = require('puppeteer');
const { AxePuppeteer } = require('@axe-core/puppeteer');
const fs = require('fs');
const path = require('path');

// URLs à tester
const urls = [
  'http://localhost:5173/',
  'http://localhost:5173/login',
  'http://localhost:5173/privacy'
];

// Fonction principale
async function checkAccessibility() {
  console.log('Démarrage de l'analyse d'accessibilité...');
  
  const browser = await puppeteer.launch();
  const results = [];
  
  try {
    for (const url of urls) {
      console.log(`Analyse de ${url}...`);
      
      const page = await browser.newPage();
      await page.goto(url, { waitUntil: 'networkidle2' });
      
      // Exécuter l'analyse axe
      const results = await new AxePuppeteer(page).analyze();
      
      // Traiter les résultats
      processResults(url, results);
      
      await page.close();
    }
  } catch (error) {
    console.error('Erreur lors de l'analyse:', error);
  } finally {
    await browser.close();
  }
  
  console.log('Analyse d'accessibilité terminée.');
}

// Traiter et afficher les résultats
function processResults(url, results) {
  console.log(`\nRésultats pour ${url}:`);
  
  // Afficher les violations
  if (results.violations.length === 0) {
    console.log('✅ Aucun problème d'accessibilité détecté!');
  } else {
    console.log(`❌ ${results.violations.length} problèmes d'accessibilité détectés:`);
    
    results.violations.forEach((violation, index) => {
      console.log(`\n${index + 1}. ${violation.help} - Impact: ${violation.impact}`);
      console.log(`   Description: ${violation.description}`);
      console.log(`   Tags: ${violation.tags.join(', ')}`);
      console.log('   Éléments affectés:');
      
      violation.nodes.forEach(node => {
        console.log(`   - ${node.html}`);
        console.log(`     Suggestion: ${node.failureSummary}`);
      });
    });
  }
  
  // Sauvegarder les résultats dans un fichier JSON
  const timestamp = new Date().toISOString().replace(/:/g, '-');
  const fileName = `accessibility-report-${url.replace(/[^a-z0-9]/gi, '-')}-${timestamp}.json`;
  const filePath = path.join(__dirname, '..', 'reports', fileName);
  
  // Créer le dossier reports s'il n'existe pas
  const reportsDir = path.join(__dirname, '..', 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  
  fs.writeFileSync(filePath, JSON.stringify(results, null, 2));
  console.log(`Rapport sauvegardé dans ${filePath}`);
}

// Exécuter le script
checkAccessibility().catch(console.error);