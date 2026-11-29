// What each catalog medicine is for, so the voice agent can answer "¿para qué sirve?".
//
// Source: the product records of Chile's Instituto de Salud Pública (registrosanitario.ispch.gob.cl),
// field "Indicación", read with Firecrawl on 28 November 2026. `use` is a short spoken summary of
// that official text, without doses: the agent says it and adds that the doctor decides. `indication`
// keeps the official text, shortened in places and never with a dose, so anyone can compare the
// summary with its source at `url`.

export interface MedicineInfo {
  use: string
  source: {
    registry: string
    url: string
    indication: string
    note?: string
  }
}

const ficha = (registry: string) =>
  `https://registrosanitario.ispch.gob.cl/Ficha.aspx?RegistroISP=${registry}`

const LOSARTAN: MedicineInfo['source'] = {
  registry: 'F-13738/24',
  url: ficha('F-13738/24'),
  indication: 'Tratamiento de la hipertensión arterial.',
}

export const MEDICINE_INFO: Record<string, MedicineInfo> = {
  'losartan-50mg-30': {
    use: 'Se usa para tratar la presión alta.',
    source: LOSARTAN,
  },
  'corodin-50mg-30': {
    use: 'Es losartán de marca. Se usa para tratar la presión alta.',
    source: {
      ...LOSARTAN,
      note: 'Record of losartán potásico 50 mg, the same active ingredient and dose. The record of the Corodin brand was not found.',
    },
  },
  'metformina-850mg-60': {
    use: 'Se usa para controlar el azúcar en la sangre en personas con diabetes tipo 2, junto con la dieta y el ejercicio.',
    source: {
      registry: 'F-16925/23',
      url: ficha('F-16925/23'),
      indication:
        'Como monoterapia está indicado como coadyuvante de la dieta y ejercicio para disminuir la glicemia en pacientes adultos y niños mayores de 10 años con diabetes tipo ii, cuya hiperglicemia no puede ser controlada con dieta.',
    },
  },
  'atorvastatina-10mg-30': {
    use: 'Se usa para bajar el colesterol y para reducir el riesgo de infarto y de accidente cerebrovascular en personas con riesgo.',
    source: {
      registry: 'F-19646/22',
      url: ficha('F-19646/22'),
      indication:
        'Atorvastatina está indicada para la reducción de los niveles sanguíneos de colesterol total, Colesterol-LDL, apolipoproteinnas B y Triglicéridos en pacientes con hipercolesterolemia primaria (heterocigota familiar y no familiar), y dislipidemia mixta, en quienes las medidas dietéticas no han surtido efecto.',
    },
  },
  'enalapril-10mg-20': {
    use: 'Se usa para tratar la presión alta y, junto con otros remedios, la insuficiencia cardiaca.',
    source: {
      registry: 'F-27633/23',
      url: ficha('F-27633/23'),
      indication:
        'Tratamiento de la hipertensión esencial cuando los métodos no farmacológicos han fallado o han sido insuficientes. En combinación con otras drogas en falla cardiaca congestiva.',
    },
  },
  'amlodipino-5mg-30': {
    use: 'Se usa para tratar la presión alta y la angina de pecho.',
    source: {
      registry: 'F-16872/23',
      url: ficha('F-16872/23'),
      indication:
        'Tratamiento de la hipertensión arterial. Tratamiento de la angina estable. Tratamiento de la angina vasoespástica (angina de prinzmetal o variante).',
    },
  },
  'omeprazol-20mg-30': {
    use: 'Se usa para tratar úlceras del estómago y del duodeno, y el reflujo de ácido.',
    source: {
      registry: 'F-26545/21',
      url: ficha('F-26545/21'),
      indication:
        'Indicado para el tratamiento de: úlcera duodenal, úlcera gástrica, úlcera gástrica y duodenal o erosiones provocadas por AINES, erradicación de Helicobacter pylori asociado a la enfermedad ulcerosa péptica en terapia combinada con antibacterianos, esofagitis por reflujo, enfermedad por reflujo gastroesofágico sintomática, dispepsia ácida, Síndrome de Zollinger-Ellison.',
    },
  },
  'eutirox-100mcg-50': {
    use: 'Se usa para reemplazar la hormona de la tiroides cuando la tiroides funciona poco o no funciona.',
    source: {
      registry: 'F-20858/24',
      url: ficha('F-20858/24'),
      indication:
        'Terapia de reemplazo o sustitución de la función tiroidea ausente o deprimida. Supresión de la secreción de tirotrofina.',
    },
  },
  'paracetamol-500mg-16': {
    use: 'Se usa para el dolor leve a moderado y para bajar la fiebre.',
    source: {
      registry: 'F-26557/21',
      url: ficha('F-26557/21'),
      indication: 'Tratamiento del dolor leve a moderado y estados febriles.',
      note: 'Record of a paracetamol 500 mg brand (Alividol), the same active ingredient and dose.',
    },
  },
  'acido-acetilsalicilico-100mg-100': {
    use: 'Se usa para el dolor y la fiebre, y en adultos también para reducir el riesgo de infarto y de accidente cerebrovascular.',
    source: {
      registry: 'F-26617/22',
      url: ficha('F-26617/22'),
      indication:
        'Para uso analgésico: tratamiento sintomático de estados dolorosos leves a moderados de origen no visceral asociados a inflamación. Reducción de estados febriles. Para uso cardiovascular: el ácido acetilsalicílico está indicado en adultos para (entre otros) la reducción del riesgo de morbilidad y mortalidad en pacientes con infarto de miocardio previo, la prevención secundaria de accidente cerebrovascular y la reducción del riesgo de un primer infarto de miocardio en personas con aumentado riesgo cardiovascular.',
    },
  },
}

// The spoken summary of a medicine, or null when the catalog gains a product before this file does.
export function medicineUse(productId: string): string | null {
  return MEDICINE_INFO[productId]?.use ?? null
}
