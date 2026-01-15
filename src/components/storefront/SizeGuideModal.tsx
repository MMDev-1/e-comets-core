import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Ruler } from 'lucide-react';

interface SizeGuideModalProps {
  trigger?: React.ReactNode;
}

const sizeCharts = {
  clothing: {
    title: 'Clothing Size Guide',
    headers: ['Size', 'Chest (in)', 'Waist (in)', 'Hips (in)', 'EU'],
    rows: [
      ['XS', '32-34', '26-28', '34-36', '42-44'],
      ['S', '34-36', '28-30', '36-38', '44-46'],
      ['M', '36-38', '30-32', '38-40', '46-48'],
      ['L', '38-40', '32-34', '40-42', '48-50'],
      ['XL', '40-42', '34-36', '42-44', '50-52'],
      ['XXL', '42-44', '36-38', '44-46', '52-54'],
    ],
  },
  shoes: {
    title: 'Shoe Size Guide',
    headers: ['US', 'UK', 'EU', 'CM'],
    rows: [
      ['6', '5', '38', '24'],
      ['7', '6', '39', '25'],
      ['8', '7', '40', '26'],
      ['9', '8', '41', '26.5'],
      ['10', '9', '42', '27'],
      ['11', '10', '43', '28'],
      ['12', '11', '44', '29'],
    ],
  },
};

export function SizeGuideModal({ trigger }: SizeGuideModalProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <button className="flex items-center gap-2 text-xs uppercase tracking-[0.1em] text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4">
            <Ruler className="h-3.5 w-3.5" />
            Size Guide
          </button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-background border-border">
        <DialogHeader>
          <DialogTitle 
            className="text-xl font-light tracking-[-0.02em]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Size Guide
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-8 py-4">
          {/* How to Measure */}
          <div className="space-y-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.15em] text-foreground">
              How to Measure
            </h3>
            <div className="grid gap-4 text-sm text-muted-foreground">
              <div className="flex gap-3">
                <span className="text-foreground font-medium">Chest:</span>
                <span>Measure around the fullest part of your chest, keeping the tape horizontal.</span>
              </div>
              <div className="flex gap-3">
                <span className="text-foreground font-medium">Waist:</span>
                <span>Measure around your natural waistline, keeping the tape comfortably loose.</span>
              </div>
              <div className="flex gap-3">
                <span className="text-foreground font-medium">Hips:</span>
                <span>Measure around the fullest part of your hips.</span>
              </div>
            </div>
          </div>

          {/* Clothing Sizes */}
          <div className="space-y-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.15em] text-foreground">
              {sizeCharts.clothing.title}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {sizeCharts.clothing.headers.map((header) => (
                      <th 
                        key={header} 
                        className="py-3 px-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sizeCharts.clothing.rows.map((row, idx) => (
                    <tr key={idx} className="border-b border-border/50">
                      {row.map((cell, cellIdx) => (
                        <td 
                          key={cellIdx} 
                          className={`py-3 px-4 ${cellIdx === 0 ? 'font-medium text-foreground' : 'text-muted-foreground'}`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Shoe Sizes */}
          <div className="space-y-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.15em] text-foreground">
              {sizeCharts.shoes.title}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {sizeCharts.shoes.headers.map((header) => (
                      <th 
                        key={header} 
                        className="py-3 px-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sizeCharts.shoes.rows.map((row, idx) => (
                    <tr key={idx} className="border-b border-border/50">
                      {row.map((cell, cellIdx) => (
                        <td 
                          key={cellIdx} 
                          className={`py-3 px-4 ${cellIdx === 0 ? 'font-medium text-foreground' : 'text-muted-foreground'}`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Fit Tips */}
          <div className="bg-muted/30 p-6 space-y-3">
            <h3 className="text-xs font-medium uppercase tracking-[0.15em] text-foreground">
              Fit Tips
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• If you're between sizes, we recommend sizing up for a more relaxed fit.</li>
              <li>• For a fitted look, choose your exact size.</li>
              <li>• Please refer to specific product pages for any unique sizing notes.</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
