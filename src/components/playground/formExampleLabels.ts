type Translate = (message: string) => string

export function emailExampleLabels(t: Translate) {
  return {
    domainLabel: t('Домен email'),
    domainListLabel: t('Список опций'),
    domainPlaceholder: t('Домен'),
    domainDescription: t('Часть адреса до @. Домен: {domain}.'),
    emptyDomainLabel: t('не выбран'),
  }
}

export function otpExampleLabels(t: Translate) {
  return {
    slotLabel: t('Символ {index} из {length}'),
    successLabel: t('Код принят.'),
    errorLabel: t('Проверьте код подтверждения.'),
  }
}
