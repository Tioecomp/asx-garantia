import openpyxl
import json
import re

wb = openpyxl.load_workbook('../EMISSÃO DE PEDIDOS ASX - FEVEREIRO 2026.xlsx', data_only=True)
ws = wb.active

# Parse products (Row 2 = headers, Row 3+ = data)
products = []
for r in range(3, ws.max_row + 1):
    code = ws.cell(row=r, column=1).value
    desc = ws.cell(row=r, column=3).value
    unit = ws.cell(row=r, column=4).value
    if code and desc and str(code).startswith('ASX'):
        products.append({
            'code': str(code).strip(),
            'description': str(desc).strip(),
            'unit': str(unit).strip() if unit else 'UN'
        })

# Auto-categorize by description prefix
def get_category(desc):
    patterns = [
        ('LANTERNA TRASEIRA LED', r'^LANTERNA TRASEIRA LED'),
        ('LANTERNA LATERAL', r'^LANTERNA LATERAL'),
        ('LANTERNA DELIMITADORA', r'^LANTERNA DELIMITAD'),
        ('LANTERNA', r'^LANTERNA '),
        ('ULTRA LED', r'^ULTRA LED'),
        ('SUPER LED', r'^SUPER LED'),
        ('LED PREMIUM', r'^LED PREMIUM'),
        ('LED COLOR SYNC', r'^LED COLOR SYNC'),
        ('LED PLUG IN', r'^LED PLUG IN'),
        ('LÂMPADA XENON', r'^LÂMPADA XENON'),
        ('LÂMPADA T10', r'^LÂMPADA T10'),
        ('LÂMPADA T20', r'^LÂMPADA T20'),
        ('LÂMPADA T5', r'^LÂMPADA T5'),
        ('LÂMPADA TORPEDO', r'^LÂMPADA TORPEDO'),
        ('LÂMPADA H4', r'^LÂMPADA H4'),
        ('LÂMPADA', r'^LÂMPADA '),
        ('FITA LED', r'^FITA LED'),
        ('GIROLED', r'^GIROLED'),
        ('MINI STROBE', r'^MINI STROBE'),
        ('KIT FAROL', r'^KIT FAROL'),
        ('CHICOTE', r'^CHICOTE'),
        ('SUPORTE', r'^SUPORTE'),
        ('MÓDULO', r'^MÓDULO|^MODULO'),
        ('BARRA LED', r'^BARRA LED'),
        ('FAROL AUXILIAR', r'^FAROL AUXILIAR|^FAROL DE'),
        ('PISCA LED', r'^PISCA LED|^PISCA '),
        ('BATERIA', r'^BATERIA'),
    ]
    for name, pattern in patterns:
        if re.match(pattern, desc, re.IGNORECASE):
            return name
    return 'OUTROS'


# Group by category
cats = {}
for p in products:
    cat_name = get_category(p['description'])
    if cat_name not in cats:
        cats[cat_name] = []
    cats[cat_name].append(p)


# Build catalog
def slugify(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')


catalog = {
    'categories': sorted([
        {
            'name': name,
            'slug': slugify(name),
            'productCount': len(prods),
            'products': sorted(prods, key=lambda x: x['code'])
        }
        for name, prods in cats.items()
    ], key=lambda x: x['name']),
    'totalProducts': len(products)
}

# Save
with open('src/data/products.json', 'w', encoding='utf-8') as f:
    json.dump(catalog, f, ensure_ascii=False, indent=2)

total = len(products)
num_cats = len(catalog['categories'])
print(f'Total products: {total}')
print(f'Categories: {num_cats}')
for c in catalog['categories']:
    cname = c['name']
    ccount = c['productCount']
    print(f'  {cname}: {ccount} products')
