<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; color: #2d3748; }
        .header { background: #1e40af; color: white; padding: 20px; text-align: center; border-radius: 8px; margin-bottom: 20px; }
        .header h1 { margin: 0; font-size: 20px; }
        .header p { margin: 5px 0 0; font-size: 12px; opacity: 0.85; }
        .student-info { background: #f0f4ff; border-left: 4px solid #1e40af; padding: 12px 16px; margin-bottom: 20px; border-radius: 4px; }
        .student-info table { width: 100%; border-collapse: collapse; }
        .student-info td { padding: 4px 8px; }
        .student-info td:first-child { font-weight: bold; color: #1e40af; width: 140px; }
        table.grades { width: 100%; border-collapse: collapse; margin-top: 10px; }
        table.grades th { background: #1e40af; color: white; padding: 8px 10px; text-align: left; }
        table.grades td { padding: 7px 10px; border-bottom: 1px solid #e2e8f0; }
        table.grades tr:nth-child(even) td { background: #f7f8fc; }
        .avg-row td { background: #dbeafe !important; font-weight: bold; color: #1e40af; }
        .general-avg { margin-top: 18px; text-align: right; font-size: 14px; font-weight: bold; }
        .general-avg span { background: #1e40af; color: white; padding: 6px 16px; border-radius: 20px; }
        .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #94a3b8; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 10px; font-weight: bold; }
        .pass { background: #d1fae5; color: #065f46; }
        .fail { background: #fee2e2; color: #991b1b; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🎓 Relevé de Notes</h1>
        <p>Académie de Gestion — Année universitaire 2024/2025</p>
    </div>

    <div class="student-info">
        <table>
            <tr>
                <td>Étudiant :</td>
                <td>{{ $student->first_name }} {{ $student->last_name }}</td>
                <td>Matricule :</td>
                <td>{{ $student->matricule }}</td>
            </tr>
            <tr>
                <td>Classe :</td>
                <td>{{ $student->schoolClass?->name ?? 'N/A' }}</td>
                <td>Filière :</td>
                <td>{{ $student->schoolClass?->field ?? 'N/A' }}</td>
            </tr>
        </table>
    </div>

    <table class="grades">
        <thead>
            <tr>
                <th>Module</th>
                <th>Code</th>
                <th>Coeff.</th>
                <th>Type</th>
                <th>Note</th>
                <th>Moyenne</th>
                <th>Statut</th>
            </tr>
        </thead>
        <tbody>
        @foreach($byModule as $item)
            @foreach($item['grades'] as $grade)
            <tr>
                <td>{{ $item['module'] }}</td>
                <td>{{ $item['code'] }}</td>
                <td>{{ $item['coefficient'] }}</td>
                <td>{{ $grade->exam_type }}</td>
                <td>{{ number_format($grade->grade, 2) }}/20</td>
                <td></td>
                <td></td>
            </tr>
            @endforeach
            <tr class="avg-row">
                <td colspan="4" style="text-align:right;">Moyenne du module :</td>
                <td></td>
                <td>{{ number_format($item['average'], 2) }}/20</td>
                <td>
                    @if($item['average'] >= 10)
                        <span class="badge pass">Validé</span>
                    @else
                        <span class="badge fail">Ajourné</span>
                    @endif
                </td>
            </tr>
        @endforeach
        </tbody>
    </table>

    <div class="general-avg">
        Moyenne générale : <span>{{ $generalAverage }}/20</span>
    </div>

    <div class="footer">
        Document généré le {{ now()->format('d/m/Y à H:i') }} — Plateforme de Gestion Académique
    </div>
</body>
</html>
