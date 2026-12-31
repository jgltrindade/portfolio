import { Project } from '../models/project.model';
import { ProjectExtras } from '../models/project-extras.model';

// Complemento de portfolio-content.ts, usado só pelas versões em teste da seção de projetos (nem é baixado com o
// carrossel). A chave é o `id` do projeto; o que faltar usa o padrão de `extrasOf`.
//
// - `code`: trechos copiados dos repositórios, sem alterações. Ao trocar, atualize também `commit` e `firstLine`.
// - `repository`: linguagens informadas pelo GitHub (sem as que não chegam a 1%) e testes contados no código, na data
//   em `checkedOn`.
const EXTRAS: Record<string, Partial<ProjectExtras>> = {
  psicosaas: {
    tagline: {
      pt: 'Agenda e prontuário para clínicas de psicologia.',
      en: 'Scheduling and clinical records for psychology practices.',
    },
    cover: { text: 'right', picture: '4% 50%' },
    brand: {
      dark: { background: '#18211d', ink: '#f1ebdf', accent: '#dc9068' },
      light: { background: '#efe9dc', ink: '#1c2621', accent: '#a0452a' },
    },
    code: {
      commit: 'c154961505af3ddbead5976d021eeb187c40aa97',
      file: 'src/PsicoSaaS.Infrastructure/Appointments/AppointmentService.cs',
      firstLine: 308,
      note: {
        pt: 'Impede duas consultas no mesmo horário.',
        en: 'Prevents two appointments at the same time.',
      },
      lines: [
        'var start = schedule.StartsAtUtc;',
        'var end = start.AddMinutes(schedule.DurationMinutes);',
        'var blocking = Appointment.BlockingStatuses.ToList();',
        '',
        '// Consulta sem filtro de visibilidade: a checagem considera toda a agenda do profissional.',
        'var conflict = await db.Appointments.AnyAsync(',
        '    a => a.ProfessionalUserId == schedule.ProfessionalUserId',
        '        && a.Id != appointmentId',
        '        && blocking.Contains(a.Status)',
        '        && a.StartsAtUtc < end',
        '        && a.EndsAtUtc > start,',
        '    cancellationToken);',
        '',
        'if (conflict)',
        '{',
        '    throw new BusinessRuleException("appointment.overlap", "O psicólogo já possui uma consulta nesse horário.");',
        '}',
      ],
    },
    repository: {
      checkedOn: '2026-12-31',
      tests: 341,
      languages: [
        ['C#', 56],
        ['TypeScript', 31],
        ['HTML', 7],
        ['CSS', 5],
        ['PowerShell', 1],
      ],
    },
  },
  'altum-morada': {
    tagline: {
      pt: 'Venda, locação e clientes de uma imobiliária.',
      en: 'Sales, rentals and clients of a real-estate agency.',
    },
    cover: { text: 'left', picture: '93% 50%' },
    brand: {
      dark: { background: '#10264a', ink: '#eaf1fb', accent: '#8db8f2' },
      light: { background: '#e1eaf7', ink: '#12294d', accent: '#1f4f99' },
    },
    code: {
      commit: '4d995aa702fd8043c144c1bff6f46bd4fa375d43',
      file: 'backend/src/AltumMorada.Domain/Commercial/RoundRobin.cs',
      firstLine: 126,
      note: {
        pt: 'Escolhe o próximo corretor da roleta de leads.',
        en: 'Picks the next agent in the lead rotation.',
      },
      lines: [
        'public static QueueEntry? PickNext(IEnumerable<QueueEntry> validBrokers, long lastAssignedQueuePosition)',
        '{',
        '    var ordered = validBrokers.OrderBy(b => b.QueuePosition).ToList();',
        '    if (ordered.Count == 0) return null;',
        '    return ordered.FirstOrDefault(b => b.QueuePosition > lastAssignedQueuePosition) ?? ordered[0];',
        '}',
      ],
    },
    repository: {
      checkedOn: '2026-12-31',
      tests: 237,
      languages: [
        ['C#', 49],
        ['TypeScript', 46],
        ['JavaScript', 4],
        ['Scripts', 1],
      ],
    },
  },
  vagaaqui: {
    tagline: {
      pt: 'Vagas de emprego perto de você, no mapa.',
      en: 'Job openings near you, on a map.',
    },
    cover: { text: 'left', picture: '88% 50%' },
    brand: {
      dark: { background: '#0b3a37', ink: '#eaf7f4', accent: '#74d3c5' },
      light: { background: '#dcefeb', ink: '#12302d', accent: '#0b645d' },
    },
    code: {
      commit: '3206ba4894ce826335e8c32e9c130b8d8dbe9085',
      file: 'backend/src/VagaAqui.Application/Geo/GeoMath.cs',
      firstLine: 27,
      note: {
        pt: 'Mede a distância entre o candidato e a vaga.',
        en: 'Measures the distance between the candidate and the job.',
      },
      lines: [
        'public static double HaversineKm(GeoPoint from, GeoPoint to)',
        '{',
        '    var dLat = ToRadians(to.Latitude - from.Latitude);',
        '    var dLon = ToRadians(to.Longitude - from.Longitude);',
        '    var lat1 = ToRadians(from.Latitude);',
        '    var lat2 = ToRadians(to.Latitude);',
        '',
        '    var a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2)',
        '            + Math.Cos(lat1) * Math.Cos(lat2) * Math.Sin(dLon / 2) * Math.Sin(dLon / 2);',
        '    var c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));',
        '    return EarthRadiusKm * c;',
        '}',
      ],
    },
    repository: {
      checkedOn: '2026-12-31',
      tests: 271,
      languages: [
        ['TypeScript', 48],
        ['C#', 48],
        ['CSS', 3],
        ['HTML', 1],
      ],
    },
  },
  fornohub: {
    tagline: {
      pt: 'Pedidos online para uma pizzaria com filiais.',
      en: 'Online ordering for a pizzeria with several locations.',
    },
    cover: { text: 'left', picture: '100% 50%' },
    brand: {
      dark: { background: '#210e07', ink: '#fcefe6', accent: '#ff7f45' },
      light: { background: '#fbe3d5', ink: '#2b120a', accent: '#a93408' },
    },
    code: {
      commit: 'fd78342dd3d6572d8eaa5f546e3681e320d5d1f6',
      file: 'src/Pizzaria.Infrastructure/Payments/FakePaymentGateway.cs',
      firstLine: 77,
      note: {
        pt: 'Confere a assinatura do aviso de pagamento antes de aceitar.',
        en: 'Checks the signature of the payment notice before accepting it.',
      },
      lines: [
        'public WebhookNotification? VerifyAndParse(IReadOnlyDictionary<string, string> headers, string body)',
        '{',
        '    var secret = options.Value.WebhookSecret;',
        '    if (string.IsNullOrEmpty(secret)) return null;',
        '    if (!headers.TryGetValue(SignatureHeader, out var signature) || string.IsNullOrWhiteSpace(signature)) return null;',
        '',
        '    var expected = Encoding.UTF8.GetBytes(Sign(secret, body));',
        '    var provided = Encoding.UTF8.GetBytes(signature.Trim().ToLowerInvariant());',
        '    if (!CryptographicOperations.FixedTimeEquals(expected, provided)) return null;',
      ],
    },
    repository: {
      checkedOn: '2026-12-31',
      tests: 77,
      languages: [
        ['C#', 50],
        ['TypeScript', 49],
        ['CSS', 1],
      ],
    },
  },
  irrigaton: {
    tagline: {
      pt: 'Rega automática de uma fazenda simulada.',
      en: 'Automatic watering for a simulated farm.',
    },
    cover: { text: 'left', picture: '76% 50%' },
    brand: {
      dark: { background: '#0b3c96', ink: '#f0f6ff', accent: '#abd1ff' },
      light: { background: '#dce9fd', ink: '#0e2140', accent: '#1353b8' },
    },
    code: {
      commit: '3db53e4203601998b1c7b4f0984ea32feb189cb7',
      file: 'backend/IrrigaTon.Api/Irrigacao/MotorDeDecisao.cs',
      firstLine: 91,
      note: {
        pt: 'Decide se rega, pela umidade do solo e pela previsão de chuva.',
        en: 'Decides whether to water, based on soil moisture and the rain forecast.',
      },
      lines: [
        'if (umidade.Valor < regras.UmidadeCritica)',
        '    return Sim(MotivoDaDecisao.UmidadeCritica,',
        '        $"{texto} é crítica, sem olhar a previsão: {tempo}", duracao, umidade);',
        '',
        'if (previsao is null)',
        '    return Sim(MotivoDaDecisao.SemPrevisao,',
        '        $"{texto} e previsão indisponível, rega por segurança: {tempo}", duracao, umidade);',
        '',
        'if (ChuvaPrevista(previsao, regras))',
        '    return Nao(MotivoDaDecisao.ChuvaPrevista, $"{texto}, mas {TextoDaChuva(previsao)}", umidade);',
        '',
        'return Sim(MotivoDaDecisao.SoloSeco, $"{texto} e sem chuva prevista: {tempo}", duracao, umidade);',
      ],
    },
    repository: {
      checkedOn: '2026-12-31',
      tests: 333,
      languages: [
        ['TypeScript', 57],
        ['C#', 31],
        ['CSS', 6],
        ['HTML', 6],
      ],
    },
  },
  nad: {
    tagline: {
      pt: 'Site de uma oficina de pranchas artesanais.',
      en: 'Website for a handcrafted surfboard workshop.',
    },
    cover: { text: 'left', picture: '81% 50%' },
    brand: {
      dark: { background: '#062f3e', ink: '#e9f6f6', accent: '#ff8a6e' },
      light: { background: '#d9eaed', ink: '#072a38', accent: '#a83a24' },
    },
    code: {
      commit: '6bbf6659046285f1a75037bb16cd1e3214638fda',
      file: 'js/prancha-3d.js',
      firstLine: 71,
      note: {
        pt: 'Transforma cada ponto da prancha em 3D em uma posição na tela.',
        en: 'Turns each point of the 3D board into a position on the screen.',
      },
      lines: [
        'function proj(p) {',
        '  var x = p[0] * cosA - p[2] * sinA;',
        '  var zr = p[0] * sinA + p[2] * cosA;',
        '  var cima = p[1] * cosF - zr * sinF;',
        '  var prof = zr * cosF + p[1] * sinF;              // positivo = mais perto de quem olha',
        '  return [x * K, -cima * K + 6, prof];',
        '}',
      ],
    },
    repository: {
      checkedOn: '2026-12-31',
      tests: 0,
      languages: [
        ['HTML', 90],
        ['CSS', 5],
        ['JavaScript', 5],
      ],
    },
  },
};

/** Cores do próprio site, para um projeto sem marca definida. */
const SITE_BRAND: ProjectExtras['brand'] = {
  dark: { background: '#2b2124', ink: '#f5eeef', accent: '#e57a8d' },
  light: { background: '#efe7e8', ink: '#231a1c', accent: '#8a1c35' },
};

export function extrasOf(project: Project): ProjectExtras {
  return {
    tagline: project.category,
    cover: { text: 'left', picture: '100% 50%' },
    brand: SITE_BRAND,
    ...EXTRAS[project.id],
  };
}

/**
 * Filtros da Grade viva, na ordem em que aparecem: o começo do nome de uma tecnologia. Os que não servem para
 * nenhum projeto, ou que servem para todos, ficam de fora sozinhos.
 */
export const PROJECT_FILTERS = [
  'Angular',
  'React',
  'TypeScript',
  'JavaScript',
  'MySQL',
  'SQL Server',
  'SignalR',
  'MQTT',
  'Docker',
];
