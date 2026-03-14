<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #2d3748; }
        .header { background: #1e40af; color: white; padding: 15px 20px; text-align: center; border-radius: 8px; margin-bottom: 20px; }
        .header h1 { margin: 0; font-size: 18px; }
        .header p { margin: 4px 0 0; font-size: 11px; opacity: 0.85; }
        .subtitle { font-size: 13px; font-weight: bold; margin-bottom: 12px; color: #1e40af; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #1e40af; color: white; padding: 8px; text-align: left; }
        td { padding: 7px 8px; border-bottom: 1px solid #e2e8f0; }
        tr:nth-child(even) td { background: #f7f8fc; }
        .num { text-align: center; color: #94a3b8; width: 30px; }
        .footer { margin-top: 24px; text-align: center; font-size: 10px; color: #94a3b8; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 9px; font-weight: bold; background: #dbeafe; color: #1e40af; }
    </style>
</head>
<body>
    <div class="header">
        <h1>📋 Liste des Étudiants</h1>
        <p>Académie de Gestion — Année universitaire 2024/2025</p>
    </div>

    <div class="subtitle">{{ $className }} — Total : {{ $students->count() }} étudiant(s)</div>

    <table>
        <thead>
            <tr>
                <th class="num">#</th>
                <th>Matricule</th>
                <th>Nom complet</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Classe</th>
            </tr>
        </thead>
        <tbody>
            @foreach($students as $i => $student)
            <tr>
                <td class="num">{{ $i + 1 }}</td>
                <td><strong>{{ $student->matricule }}</strong></td>
                <td>{{ $student->first_name }} {{ $student->last_name }}</td>
                <td>{{ $student->user?->email }}</td>
                <td>{{ $student->phone ?? '—' }}</td>
                <td><span class="badge">{{ $student->schoolClass?->name ?? 'N/A' }}</span></td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        Document généré le {{ now()->format('d/m/Y à H:i') }} — Plateforme de Gestion Académique
    </div>
</body>
</html>
