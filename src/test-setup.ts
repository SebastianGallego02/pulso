import { applyLocale } from '@/i18n'

// jsdom informa "en-US" como idioma del navegador: los tests comprueban los textos en español.
applyLocale('es')
